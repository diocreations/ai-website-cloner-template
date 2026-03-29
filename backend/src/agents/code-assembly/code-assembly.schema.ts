import { z } from "zod";

const fileSchema = z.object({
  path: z
    .string()
    .describe("Relative file path from project root, e.g. 'src/app/page.tsx', 'src/components/Hero.tsx'"),
  content: z
    .string()
    .describe("Complete file content — valid, production-ready code"),
  language: z
    .enum(["typescript", "tsx", "css", "json", "javascript"])
    .describe("File language for syntax highlighting and validation"),
});

export const codeAssemblyOutputSchema = z.object({
  files: z
    .array(fileSchema)
    .min(5)
    .describe("All project files with their complete contents"),
  packageJson: z
    .record(z.unknown())
    .describe("Complete package.json object with name, dependencies, scripts, etc."),
  metadata: z.object({
    framework: z
      .string()
      .describe("Primary framework used, e.g. 'next'"),
    frameworkVersion: z
      .string()
      .describe("Framework version, e.g. '15.1.0'"),
    cssFramework: z
      .string()
      .describe("CSS framework used, e.g. 'tailwindcss'"),
    totalFiles: z
      .number()
      .int()
      .describe("Total number of generated files"),
    totalLines: z
      .number()
      .int()
      .describe("Approximate total lines of code across all files"),
    sections: z
      .array(z.string())
      .describe("List of section component names generated"),
  }),
});

export type CodeAssemblyOutput = z.infer<typeof codeAssemblyOutputSchema>;
