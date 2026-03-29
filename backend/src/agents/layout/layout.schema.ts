import { z } from "zod";

const componentSchema = z.object({
  type: z
    .string()
    .describe("Component type, e.g. 'heading', 'paragraph', 'button', 'image', 'card', 'icon', 'input', 'badge', 'avatar', 'list'"),
  props: z
    .record(z.unknown())
    .describe("Component props including text content, variant, size, href, src, alt, etc."),
});

const sectionLayoutSchema = z.object({
  type: z
    .string()
    .describe("Section identifier matching the planner output, e.g. 'hero', 'features'"),
  order: z.number().int().describe("Display order starting from 0"),
  grid: z.object({
    columns: z.number().int().min(1).max(12).describe("Number of grid columns (1-12)"),
    gap: z.string().describe("Tailwind gap class, e.g. 'gap-6', 'gap-8'"),
    alignment: z
      .enum(["start", "center", "end", "stretch"])
      .describe("Cross-axis alignment"),
    responsive: z
      .object({
        mobile: z.number().int().min(1).max(12).describe("Columns on mobile (<640px)"),
        tablet: z.number().int().min(1).max(12).describe("Columns on tablet (640-1024px)"),
        desktop: z.number().int().min(1).max(12).describe("Columns on desktop (>1024px)"),
      })
      .describe("Responsive column counts at each breakpoint"),
  }),
  components: z
    .array(componentSchema)
    .min(1)
    .describe("Ordered list of UI components within this section"),
  containerWidth: z
    .enum(["full", "xl", "lg", "md", "sm"])
    .describe("Max-width constraint: full=100%, xl=1280px, lg=1024px, md=768px, sm=640px"),
  padding: z
    .string()
    .describe("Tailwind padding classes, e.g. 'py-16 px-4', 'py-24 px-6'"),
});

const pageLayoutSchema = z.object({
  slug: z.string().describe("URL slug for this page, e.g. '/' for homepage"),
  title: z.string().describe("Page title for <title> tag"),
  sections: z
    .array(sectionLayoutSchema)
    .min(1)
    .describe("All sections for this page in display order"),
});

export const layoutOutputSchema = z.object({
  pages: z
    .array(pageLayoutSchema)
    .min(1)
    .describe("All pages with their complete section layouts"),
});

export type LayoutOutput = z.infer<typeof layoutOutputSchema>;
