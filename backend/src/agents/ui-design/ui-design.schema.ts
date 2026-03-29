import { z } from "zod";

const componentDesignSchema = z.object({
  sectionType: z
    .string()
    .describe("Section identifier matching layout and copy, e.g. 'hero', 'features'"),
  jsx: z
    .string()
    .describe("Complete React JSX string for the section component using Tailwind CSS classes. Must be a valid functional component body (the return statement content)."),
  tailwindClasses: z
    .array(z.string())
    .describe("List of notable Tailwind utility classes used in this component for documentation purposes"),
  designNotes: z
    .string()
    .describe("Brief explanation of design decisions: color choices, spacing rationale, visual hierarchy approach"),
});

export const uiDesignOutputSchema = z.object({
  components: z
    .array(componentDesignSchema)
    .min(4)
    .describe("UI component designs for every section in the layout"),
});

export type UIDesignOutput = z.infer<typeof uiDesignOutputSchema>;
