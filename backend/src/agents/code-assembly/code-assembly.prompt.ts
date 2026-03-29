import type { PlannerOutput } from "../planner/planner.schema.js";
import type { LayoutOutput } from "../layout/layout.schema.js";
import type { CopywritingOutput } from "../copywriting/copywriting.schema.js";
import type { AnimationOutput } from "../animation/animation.schema.js";
import type { AssetOutput } from "../asset/asset.schema.js";
import type { AgentContext } from "../types.js";

export interface CodeAssemblyInput {
  plan: PlannerOutput;
  layout: LayoutOutput;
  copy: CopywritingOutput;
  animation: AnimationOutput;
  assets: AssetOutput;
}

export function buildCodeAssemblyPrompt(input: CodeAssemblyInput, _context: AgentContext) {
  const systemPrompt = `You are an expert full-stack engineer specializing in Next.js 15 and the App Router architecture. Your role is to assemble a complete, production-ready website project from pre-designed components, layouts, copy, animations, and assets. Every file you generate must compile without errors and follow Next.js best practices.

Project structure requirements:
1. **src/app/layout.tsx**: Root layout with HTML head (title, meta, favicon, Google Fonts import via next/font/google), body wrapper with the selected font classes, and children slot.
2. **src/app/page.tsx**: Homepage that imports and renders all section components in order. Each section is a separate component imported from src/components/.
3. **src/app/globals.css**: Tailwind CSS v4 directives (@import "tailwindcss"), CSS custom properties for the brand color scheme (mapped from oklch values), and any global styles.
4. **src/components/{SectionName}.tsx**: Individual React components for each section (Hero.tsx, Features.tsx, Testimonials.tsx, Pricing.tsx, CTA.tsx, Footer.tsx, etc.). Each must be a named export using "use client" directive since they use Framer Motion.
5. **package.json**: Complete with name, version, scripts (dev, build, start, lint), and all dependencies (next, react, react-dom, framer-motion, lucide-react, tailwindcss, @tailwindcss/postcss, postcss, typescript, @types/react, @types/node).
6. **tsconfig.json**: Standard Next.js TypeScript config with strict mode, paths alias, and JSX preservation.
7. **postcss.config.mjs**: PostCSS config using @tailwindcss/postcss plugin.
8. **next.config.ts**: Next.js config with image domains for Unsplash.

Code quality standards:
- Use TypeScript strict mode throughout — no any types, proper interface definitions
- All components must use "use client" if they import Framer Motion
- Use named exports (export function Hero() {}) not default exports
- Import Lucide icons individually: import { Zap, Shield } from "lucide-react"
- Use next/image for all images with proper width, height, and alt props
- Configure next/image remotePatterns for images.unsplash.com
- Apply the brand color scheme via CSS custom properties and Tailwind utilities
- Ensure all Framer Motion animations from the animation agent are properly integrated
- Use the actual copy content from the copywriting agent — no placeholder text
- Include proper meta tags and Open Graph data in the root layout
- Add the "Made by Dio" branding in the footer with a butterfly SVG

The assembled code must be deployable with "npm run dev" out of the box.

Return your project as a JSON object matching the required schema exactly.`;

  const userPrompt = `Assemble a complete Next.js 15 + Tailwind CSS project from these inputs.

Business Plan:
${JSON.stringify(input.plan, null, 2)}

Layout Architecture:
${JSON.stringify(input.layout, null, 2)}

Website Copy:
${JSON.stringify(input.copy, null, 2)}

Animated Components:
${JSON.stringify(input.animation, null, 2)}

Visual Assets:
${JSON.stringify(input.assets, null, 2)}

Generate a JSON object with:
- files: array of {path, content, language} for every project file
- packageJson: complete package.json object
- metadata: {framework, frameworkVersion, cssFramework, totalFiles, totalLines, sections}

Every file must contain complete, valid, production-ready code. Do not use placeholder comments or TODO markers. The project must work immediately with "npm install && npm run dev".`;

  return { systemPrompt, userPrompt };
}
