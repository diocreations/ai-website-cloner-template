import { logger } from "../utils/logger.js";

export interface VercelProject {
  projectId: string;
  name: string;
}

export interface VercelDeployment {
  deploymentId: string;
  url: string;
  status: string;
}

export interface VercelDeploymentStatus {
  status: string;
  url: string;
  readyState: string;
}

interface VercelProjectResponse {
  id: string;
  name: string;
}

interface VercelDeploymentResponse {
  id: string;
  url: string;
  readyState: string;
}

export class VercelClient {
  private baseUrl = "https://api.vercel.com";
  private headers: Record<string, string>;
  private teamId?: string;

  constructor(token: string, teamId?: string) {
    this.teamId = teamId;
    this.headers = {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  }

  private teamParam(): string {
    return this.teamId ? `?teamId=${this.teamId}` : "";
  }

  private appendTeamParam(url: string): string {
    const separator = url.includes("?") ? "&" : "?";
    return this.teamId ? `${url}${separator}teamId=${this.teamId}` : url;
  }

  async createProject(
    name: string,
    repoUrl: string
  ): Promise<VercelProject> {
    const url = `${this.baseUrl}/v10/projects${this.teamParam()}`;

    const res = await fetch(url, {
      method: "POST",
      headers: this.headers,
      body: JSON.stringify({
        name,
        framework: "nextjs",
        gitRepository: {
          type: "github",
          repo: repoUrl.replace("https://github.com/", ""),
        },
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      logger.error(
        { status: res.status, body, projectName: name },
        "Vercel create project failed"
      );
      throw new Error(`Vercel create project failed: ${res.status} ${body}`);
    }

    const data = (await res.json()) as VercelProjectResponse;

    logger.info(
      { projectId: data.id, projectName: data.name },
      "Vercel project created"
    );

    return { projectId: data.id, name: data.name };
  }

  async triggerDeployment(
    projectName: string
  ): Promise<VercelDeployment> {
    const url = `${this.baseUrl}/v13/deployments${this.teamParam()}`;

    const res = await fetch(url, {
      method: "POST",
      headers: this.headers,
      body: JSON.stringify({
        name: projectName,
        target: "production",
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      logger.error(
        { status: res.status, body, projectName },
        "Vercel trigger deployment failed"
      );
      throw new Error(`Vercel deploy failed: ${res.status} ${body}`);
    }

    const data = (await res.json()) as VercelDeploymentResponse;

    logger.info(
      { deploymentId: data.id, url: data.url, projectName },
      "Vercel deployment triggered"
    );

    return {
      deploymentId: data.id,
      url: `https://${data.url}`,
      status: data.readyState,
    };
  }

  async getDeploymentStatus(
    deploymentId: string
  ): Promise<VercelDeploymentStatus> {
    const url = this.appendTeamParam(
      `${this.baseUrl}/v13/deployments/${deploymentId}`
    );

    const res = await fetch(url, { headers: this.headers });

    if (!res.ok) {
      const body = await res.text();
      logger.error(
        { status: res.status, body, deploymentId },
        "Vercel get deployment status failed"
      );
      throw new Error(
        `Vercel get deployment status failed: ${res.status} ${body}`
      );
    }

    const data = (await res.json()) as VercelDeploymentResponse;

    return {
      status: data.readyState,
      url: `https://${data.url}`,
      readyState: data.readyState,
    };
  }

  async addDomain(
    projectName: string,
    domain: string
  ): Promise<void> {
    const url = `${this.baseUrl}/v10/projects/${projectName}/domains${this.teamParam()}`;

    const res = await fetch(url, {
      method: "POST",
      headers: this.headers,
      body: JSON.stringify({ name: domain }),
    });

    if (!res.ok) {
      const body = await res.text();
      logger.error(
        { status: res.status, body, projectName, domain },
        "Vercel add domain failed"
      );
      throw new Error(`Vercel add domain failed: ${res.status} ${body}`);
    }

    logger.info(
      { projectName, domain },
      "Domain added to Vercel project"
    );
  }

  async removeDomain(
    projectName: string,
    domain: string
  ): Promise<void> {
    const url = `${this.baseUrl}/v10/projects/${projectName}/domains/${domain}${this.teamParam()}`;

    const res = await fetch(url, {
      method: "DELETE",
      headers: this.headers,
    });

    if (!res.ok) {
      const body = await res.text();
      logger.error(
        { status: res.status, body, projectName, domain },
        "Vercel remove domain failed"
      );
      throw new Error(`Vercel remove domain failed: ${res.status} ${body}`);
    }

    logger.info(
      { projectName, domain },
      "Domain removed from Vercel project"
    );
  }

  async listDeployments(
    projectId: string,
    limit = 10
  ): Promise<
    Array<{
      id: string;
      url: string;
      readyState: string;
      createdAt: number;
    }>
  > {
    const url = this.appendTeamParam(
      `${this.baseUrl}/v6/deployments?projectId=${projectId}&limit=${limit}`
    );

    const res = await fetch(url, { headers: this.headers });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Vercel list deployments failed: ${res.status} ${body}`);
    }

    const data = (await res.json()) as {
      deployments: Array<{
        uid: string;
        url: string;
        readyState: string;
        createdAt: number;
      }>;
    };

    return data.deployments.map((d) => ({
      id: d.uid,
      url: `https://${d.url}`,
      readyState: d.readyState,
      createdAt: d.createdAt,
    }));
  }

  async deleteProject(projectName: string): Promise<void> {
    const url = `${this.baseUrl}/v10/projects/${projectName}${this.teamParam()}`;

    const res = await fetch(url, {
      method: "DELETE",
      headers: this.headers,
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Vercel delete project failed: ${res.status} ${body}`);
    }

    logger.info({ projectName }, "Vercel project deleted");
  }
}
