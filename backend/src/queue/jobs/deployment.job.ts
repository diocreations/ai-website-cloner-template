import type { Job } from "bullmq";
import type { Logger } from "pino";
import prisma from "../../db/client.js";
import { logger } from "../../utils/logger.js";
import { GitHubClient } from "../../infrastructure/github.client.js";
import { VercelClient } from "../../infrastructure/vercel.client.js";
import { CloudflareClient } from "../../infrastructure/cloudflare.client.js";
import { emitDeploymentStatus } from "../events.js";

export interface DeploymentJobData {
  deploymentId: string;
  projectId: string;
  triggeredBy: string;
}

export interface DeploymentJobResult {
  deploymentId: string;
  status: "LIVE" | "FAILED";
  deployUrl?: string;
  duration: number;
}

export async function handleDeploymentJob(
  job: Job<DeploymentJobData>
): Promise<DeploymentJobResult> {
  const { deploymentId, projectId, triggeredBy } = job.data;
  const startTime = Date.now();

  const jobLogger = logger.child({
    deploymentId,
    projectId,
    triggeredBy,
    jobId: job.id,
  });

  jobLogger.info("Starting deployment job");

  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        pages: {
          include: { sections: { orderBy: { order: "asc" } } },
          orderBy: { order: "asc" },
        },
        domains: {
          where: { status: "ACTIVE" },
        },
        generation: {
          select: { output: true },
        },
      },
    });

    if (!project) {
      throw new Error(`Project not found: ${projectId}`);
    }

    await prisma.deployment.update({
      where: { id: deploymentId },
      data: { status: "BUILDING" },
    });

    emitDeploymentStatus(deploymentId, {
      status: "BUILDING",
    });

    jobLogger.info("Building project files");

    const files = buildProjectFiles(project);

    const githubToken = await getInfraCredential("GITHUB_TOKEN");
    const github = new GitHubClient(githubToken);

    const repoName = `dio-${project.name.toLowerCase().replace(/[^a-z0-9-]/g, "-")}-${project.id.slice(0, 8)}`;

    jobLogger.info({ repoName }, "Creating GitHub repository");

    let repoUrl: string;
    let owner: string;

    try {
      const repoResult = await github.createRepo(repoName, true);
      repoUrl = repoResult.repoUrl;
      owner = repoUrl.split("/")[3];
    } catch (repoError) {
      if (
        repoError instanceof Error &&
        repoError.message.includes("already exists")
      ) {
        const userResponse = await github.getAuthenticatedUser();
        owner = userResponse.login;
        repoUrl = `https://github.com/${owner}/${repoName}`;
        jobLogger.info({ repoName }, "Repository already exists, reusing");
      } else {
        throw repoError;
      }
    }

    const commitSha = await github.pushFiles(
      owner,
      repoName,
      files,
      `Deploy by Diocreations AI (triggered by ${triggeredBy})`
    );

    await prisma.deployment.update({
      where: { id: deploymentId },
      data: {
        status: "DEPLOYING",
        commitSha,
      },
    });

    emitDeploymentStatus(deploymentId, {
      status: "DEPLOYING",
    });

    jobLogger.info({ commitSha }, "Code pushed, triggering Vercel deployment");

    const vercelToken = await getInfraCredential("VERCEL_TOKEN");
    const vercelTeamId = process.env["VERCEL_TEAM_ID"];
    const vercel = new VercelClient(vercelToken, vercelTeamId);

    let vercelProjectId: string;
    try {
      const vercelProject = await vercel.createProject(repoName, repoUrl);
      vercelProjectId = vercelProject.projectId;
    } catch (projectError) {
      jobLogger.warn(
        { err: projectError },
        "Vercel project may already exist, attempting deployment"
      );
      vercelProjectId = repoName;
    }

    const deployment = await vercel.triggerDeployment(
      typeof vercelProjectId === "string" ? vercelProjectId : repoName
    );

    const deployUrl = await waitForDeployment(
      vercel,
      deployment.deploymentId,
      jobLogger
    );

    const customDomain = project.domains[0];
    if (customDomain) {
      try {
        const cfToken = await getInfraCredential("CLOUDFLARE_TOKEN");
        const cfZoneId = process.env["CLOUDFLARE_ZONE_ID"];

        if (cfToken && cfZoneId) {
          const cloudflare = new CloudflareClient(cfToken, cfZoneId);

          await vercel.addDomain(repoName, customDomain.domain);
          await cloudflare.createDNSRecord(
            "CNAME",
            customDomain.domain,
            "cname.vercel-dns.com",
            true
          );

          await prisma.domain.update({
            where: { id: customDomain.id },
            data: { status: "ACTIVE", sslStatus: "active" },
          });

          jobLogger.info(
            { domain: customDomain.domain },
            "Custom domain configured"
          );
        }
      } catch (dnsError) {
        jobLogger.error(
          { err: dnsError, domain: customDomain.domain },
          "Custom domain setup failed, deployment still live on default URL"
        );
      }
    }

    const duration = Date.now() - startTime;

    await prisma.deployment.update({
      where: { id: deploymentId },
      data: {
        status: "LIVE",
        deployUrl,
        duration,
        completedAt: new Date(),
      },
    });

    await prisma.project.update({
      where: { id: projectId },
      data: {
        liveUrl: deployUrl,
        status: "LIVE",
      },
    });

    emitDeploymentStatus(deploymentId, {
      status: "LIVE",
      url: deployUrl,
    });

    jobLogger.info({ deployUrl, duration }, "Deployment completed successfully");

    return {
      deploymentId,
      status: "LIVE",
      deployUrl,
      duration,
    };
  } catch (error) {
    const duration = Date.now() - startTime;
    const errorMessage =
      error instanceof Error ? error.message : "Unknown deployment error";

    await prisma.deployment.update({
      where: { id: deploymentId },
      data: {
        status: "FAILED",
        buildLogs: errorMessage,
        duration,
        completedAt: new Date(),
      },
    });

    emitDeploymentStatus(deploymentId, {
      status: "FAILED",
      error: errorMessage,
    });

    jobLogger.error({ err: error, duration }, "Deployment job failed");

    return {
      deploymentId,
      status: "FAILED",
      duration,
    };
  }
}

interface ProjectWithPages {
  name: string;
  pages: Array<{
    slug: string;
    title: string;
    sections: Array<{
      type: string;
      order: number;
      props: unknown;
      locked: boolean;
    }>;
  }>;
  generation: { output: unknown } | null;
}

function buildProjectFiles(
  project: ProjectWithPages
): Array<{ path: string; content: string }> {
  const files: Array<{ path: string; content: string }> = [];

  files.push({
    path: "package.json",
    content: JSON.stringify(
      {
        name: project.name.toLowerCase().replace(/\s+/g, "-"),
        version: "1.0.0",
        private: true,
        scripts: {
          dev: "next dev",
          build: "next build",
          start: "next start",
        },
        dependencies: {
          next: "^14.2.0",
          react: "^18.2.0",
          "react-dom": "^18.2.0",
        },
        devDependencies: {
          "@types/node": "^20.0.0",
          "@types/react": "^18.2.0",
          typescript: "^5.4.0",
        },
      },
      null,
      2
    ),
  });

  files.push({
    path: "tsconfig.json",
    content: JSON.stringify(
      {
        compilerOptions: {
          target: "ES2017",
          lib: ["dom", "dom.iterable", "esnext"],
          allowJs: true,
          skipLibCheck: true,
          strict: true,
          noEmit: true,
          esModuleInterop: true,
          module: "esnext",
          moduleResolution: "bundler",
          resolveJsonModule: true,
          isolatedModules: true,
          jsx: "preserve",
          incremental: true,
          paths: { "@/*": ["./src/*"] },
        },
        include: ["next-env.d.ts", "**/*.ts", "**/*.tsx"],
        exclude: ["node_modules"],
      },
      null,
      2
    ),
  });

  files.push({
    path: "next.config.mjs",
    content: "/** @type {import('next').NextConfig} */\nconst nextConfig = {};\nexport default nextConfig;\n",
  });

  files.push({
    path: "src/app/layout.tsx",
    content: `export const metadata = { title: '${project.name}', description: 'Built with Diocreations AI' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
`,
  });

  for (const page of project.pages) {
    const pagePath =
      page.slug === "/"
        ? "src/app/page.tsx"
        : `src/app/${page.slug}/page.tsx`;

    const sectionsJson = JSON.stringify(page.sections, null, 2);

    files.push({
      path: pagePath,
      content: `// ${page.title} - Generated by Diocreations AI
const sections = ${sectionsJson};

export default function ${toPascalCase(page.title)}Page() {
  return (
    <main>
      {sections.map((section: { type: string; props: Record<string, unknown> }, i: number) => (
        <section key={i} data-type={section.type}>
          {/* Section: {section.type} */}
          <div dangerouslySetInnerHTML={{ __html: renderSection(section) }} />
        </section>
      ))}
      <footer style={{ textAlign: 'center', padding: '1rem', opacity: 0.6, fontSize: '0.75rem' }}>
        Made by Dio
      </footer>
    </main>
  );
}

function renderSection(section: { type: string; props: Record<string, unknown> }): string {
  const props = section.props as Record<string, string>;
  switch (section.type) {
    case 'hero':
      return \`<div style="padding:4rem 2rem;text-align:center"><h1>\${props.heading ?? ''}</h1><p>\${props.subheading ?? ''}</p></div>\`;
    case 'features':
      return \`<div style="padding:4rem 2rem"><h2>\${props.heading ?? 'Features'}</h2></div>\`;
    case 'cta':
      return \`<div style="padding:4rem 2rem;text-align:center"><h2>\${props.heading ?? ''}</h2></div>\`;
    default:
      return \`<div style="padding:2rem">\${JSON.stringify(props)}</div>\`;
  }
}
`,
    });
  }

  if (project.generation?.output) {
    files.push({
      path: "src/generated-output.json",
      content: JSON.stringify(project.generation.output, null, 2),
    });
  }

  return files;
}

function toPascalCase(str: string): string {
  return str
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join("");
}

async function waitForDeployment(
  vercel: VercelClient,
  vercelDeploymentId: string,
  jobLogger: Logger
): Promise<string> {
  const maxAttempts = 60;
  const pollIntervalMs = 5000;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const status = await vercel.getDeploymentStatus(vercelDeploymentId);

    jobLogger.debug(
      { attempt, readyState: status.readyState },
      "Polling deployment status"
    );

    if (status.readyState === "READY") {
      return status.url;
    }

    if (status.readyState === "ERROR" || status.readyState === "CANCELED") {
      throw new Error(
        `Vercel deployment failed with state: ${status.readyState}`
      );
    }

    await delay(pollIntervalMs);
  }

  throw new Error("Vercel deployment timed out after 5 minutes");
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function getInfraCredential(envKey: string): Promise<string> {
  const value = process.env[envKey];
  if (!value) {
    throw new Error(
      `Infrastructure credential ${envKey} is not set in environment`
    );
  }
  return value;
}
