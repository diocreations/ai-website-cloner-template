import { z } from "zod";

const imageAssetSchema = z.object({
  section: z
    .string()
    .describe("Which section this image belongs to, e.g. 'hero', 'features'"),
  src: z
    .string()
    .describe("Unsplash URL or local path. Use format: https://images.unsplash.com/photo-{id}?w={width}&h={height}&fit=crop"),
  alt: z
    .string()
    .describe("Descriptive alt text for accessibility and SEO"),
  type: z
    .enum(["hero", "background", "feature", "testimonial-avatar", "team", "product", "logo", "decorative"])
    .describe("Image usage category for sizing and optimization hints"),
  width: z
    .number()
    .int()
    .optional()
    .describe("Recommended display width in pixels"),
  height: z
    .number()
    .int()
    .optional()
    .describe("Recommended display height in pixels"),
});

const iconAssetSchema = z.object({
  name: z
    .string()
    .describe("Lucide icon name in kebab-case, e.g. 'arrow-right', 'check-circle', 'zap'"),
  section: z
    .string()
    .describe("Which section this icon belongs to"),
  library: z
    .enum(["lucide-react"])
    .describe("Icon library to use — always lucide-react for this project"),
  purpose: z
    .string()
    .describe("What this icon represents, e.g. 'CTA arrow', 'feature: speed'"),
});

export const assetOutputSchema = z.object({
  images: z
    .array(imageAssetSchema)
    .min(3)
    .describe("All images needed across the website sections"),
  icons: z
    .array(iconAssetSchema)
    .min(5)
    .describe("All icons needed across the website sections"),
  favicon: z.object({
    emoji: z
      .string()
      .describe("Single emoji to use as a favicon, e.g. a rocket, a paintbrush, matching the brand"),
    description: z
      .string()
      .describe("Why this emoji was chosen for the brand"),
  }),
  ogImage: z.object({
    concept: z
      .string()
      .describe("Description of the ideal OG image for social sharing"),
    backgroundColor: z
      .string()
      .describe("Background color for the OG image in hex or oklch"),
    textOverlay: z
      .string()
      .describe("Text to overlay on the OG image (usually business name + tagline)"),
  }),
});

export type AssetOutput = z.infer<typeof assetOutputSchema>;
