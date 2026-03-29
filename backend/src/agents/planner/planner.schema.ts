import { z } from "zod";

export const plannerOutputSchema = z.object({
  businessType: z
    .string()
    .describe("The industry or category of the business, e.g. 'restaurant', 'saas', 'ecommerce'"),
  businessName: z
    .string()
    .describe("The name of the business extracted or inferred from the user prompt"),
  sections: z
    .array(
      z.object({
        type: z.string().describe("Section identifier, e.g. 'hero', 'features', 'testimonials', 'pricing', 'cta', 'footer'"),
        title: z.string().describe("Human-readable title for this section"),
        purpose: z.string().describe("What this section achieves for the visitor"),
        order: z.number().int().describe("Display order starting from 0"),
      })
    )
    .min(4)
    .describe("Ordered list of page sections following proven conversion patterns"),
  colorScheme: z.object({
    primary: z.string().describe("Primary brand color in oklch format, e.g. 'oklch(0.65 0.25 260)'"),
    secondary: z.string().describe("Secondary accent color in oklch format"),
    accent: z.string().describe("Highlight / CTA color in oklch format"),
    background: z.string().describe("Page background color in oklch format"),
    text: z.string().describe("Main text color in oklch format"),
  }),
  typography: z.object({
    heading: z.string().describe("Google Font family for headings, e.g. 'Inter'"),
    body: z.string().describe("Google Font family for body text, e.g. 'DM Sans'"),
  }),
  tone: z
    .string()
    .describe("The writing tone, e.g. 'professional', 'playful', 'luxury', 'friendly'"),
  features: z
    .array(z.string())
    .min(3)
    .describe("Key features or services the business offers"),
  targetAudience: z
    .string()
    .describe("Description of the primary target audience"),
  keySellingPoints: z
    .array(z.string())
    .min(2)
    .describe("Unique selling propositions that differentiate the business"),
});

export type PlannerOutput = z.infer<typeof plannerOutputSchema>;
