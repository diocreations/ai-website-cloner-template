import { z } from "zod";

const testimonialSchema = z.object({
  quote: z.string().describe("The testimonial text"),
  author: z.string().describe("Full name of the person"),
  role: z.string().describe("Job title or role"),
  company: z.string().optional().describe("Company name if applicable"),
  avatar: z.string().optional().describe("Avatar image path"),
  rating: z.number().min(1).max(5).optional().describe("Star rating 1-5"),
});

const ctaSchema = z.object({
  text: z.string().describe("Button label text"),
  href: z.string().describe("Link target URL or anchor"),
  variant: z
    .enum(["primary", "secondary", "ghost", "outline"])
    .optional()
    .describe("Button visual variant"),
});

const sectionCopySchema = z.object({
  sectionType: z
    .string()
    .describe("Section identifier matching layout output, e.g. 'hero', 'features'"),
  heading: z.string().describe("Main heading for the section, compelling and benefit-driven"),
  subheading: z
    .string()
    .optional()
    .describe("Supporting subheading that elaborates on the heading"),
  body: z
    .string()
    .optional()
    .describe("Body paragraph with persuasive copy"),
  cta: ctaSchema.optional().describe("Call-to-action button if this section needs one"),
  items: z
    .array(
      z.object({
        title: z.string().describe("Item heading"),
        description: z.string().describe("Item description"),
        icon: z.string().optional().describe("Suggested icon name from Lucide"),
      })
    )
    .optional()
    .describe("List of feature items, benefits, or service cards"),
  testimonials: z
    .array(testimonialSchema)
    .optional()
    .describe("Customer testimonials for social proof sections"),
  pricingTiers: z
    .array(
      z.object({
        name: z.string().describe("Tier name, e.g. 'Starter', 'Professional'"),
        price: z.string().describe("Formatted price, e.g. '$29/mo' or 'Free'"),
        description: z.string().describe("Short tier description"),
        features: z.array(z.string()).describe("List of included features"),
        cta: ctaSchema.describe("Tier-specific CTA button"),
        highlighted: z.boolean().optional().describe("Whether this tier is visually emphasized"),
      })
    )
    .optional()
    .describe("Pricing tiers for pricing sections"),
  stats: z
    .array(
      z.object({
        value: z.string().describe("Numeric value, e.g. '10,000+' or '99.9%'"),
        label: z.string().describe("What the stat measures"),
      })
    )
    .optional()
    .describe("Key metrics for social proof"),
});

export const copywritingOutputSchema = z.object({
  sections: z
    .array(sectionCopySchema)
    .min(4)
    .describe("Copy for every section in the layout"),
});

export type CopywritingOutput = z.infer<typeof copywritingOutputSchema>;
