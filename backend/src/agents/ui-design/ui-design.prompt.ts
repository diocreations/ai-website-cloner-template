import type { PlannerOutput } from "../planner/planner.schema.js";
import type { LayoutOutput } from "../layout/layout.schema.js";
import type { CopywritingOutput } from "../copywriting/copywriting.schema.js";
import type { AgentContext } from "../types.js";

export interface UIDesignInput {
  plan: PlannerOutput;
  layout: LayoutOutput;
  copy: CopywritingOutput;
}

export function buildUIDesignPrompt(input: UIDesignInput, _context: AgentContext) {
  const systemPrompt = `You are an expert frontend developer and UI designer who creates stunning, production-ready React components with Tailwind CSS. You specialize in premium visual design that combines modern aesthetics with proven UX patterns. Every component you create is pixel-perfect, responsive, and visually impressive.

Your design toolkit includes:
1. **Gradients**: Use subtle linear and radial gradients for backgrounds, cards, and CTAs. Combine oklch colors from the brand palette for smooth, perceptually uniform gradients. Example: bg-gradient-to-br from the primary to a slightly shifted hue.
2. **Glassmorphism**: Apply backdrop-blur, semi-transparent backgrounds (bg-white/10), and subtle borders (border-white/20) for modern glass effects on cards and navigation.
3. **Shadows**: Layer multiple box-shadows for depth — use shadow-xl for cards, shadow-2xl for hero elements, and colored shadows (shadow-primary/20) for brand cohesion.
4. **Micro-interactions**: Add hover:scale-105, hover:shadow-2xl, transition-all duration-300 to interactive elements. Buttons should have clear hover and active states.
5. **Typography hierarchy**: Use text-5xl/text-6xl for hero headings, text-3xl for section headings, text-lg for subheadings, text-base for body. Apply font-bold for headings, font-medium for subheadings, font-normal for body.
6. **Spacing system**: Follow a consistent spacing scale — use space-y-4 within sections, gap-6 or gap-8 for grids, py-24 for section padding. Maintain generous whitespace for premium feel.
7. **Responsive patterns**: Mobile-first with grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 patterns. Stack content vertically on mobile, expand horizontally on desktop. Use container mx-auto for centered layouts.
8. **Color application**: Use the brand colors from the color scheme for primary elements (buttons, links, accents) and neutral grays for text and backgrounds. Ensure sufficient contrast ratios for accessibility.

For each section, produce a complete JSX string that could be directly used as the return value of a React functional component. Include all Tailwind classes inline. Use realistic content from the copywriting output — do not use placeholder text. Reference images with paths like /images/{section}-{n}.jpg.

The JSX must be syntactically valid and use className (not class). Use semantic HTML elements: section, header, nav, main, article, aside, footer. Include aria-labels on interactive elements.

Return your designs as a JSON object matching the required schema exactly.`;

  const userPrompt = `Design premium React + Tailwind CSS components for every section.

Brand Color Scheme:
${JSON.stringify(input.plan.colorScheme, null, 2)}

Typography: Heading="${input.plan.typography.heading}", Body="${input.plan.typography.body}"

Layout Structure:
${JSON.stringify(input.layout, null, 2)}

Section Copy:
${JSON.stringify(input.copy, null, 2)}

Generate a JSON object with a "components" array. Each component has sectionType, jsx (complete React JSX string with Tailwind classes), tailwindClasses (notable classes used), and designNotes. Use the actual copy content in the JSX. Make every section visually stunning with gradients, shadows, and modern design patterns.`;

  return { systemPrompt, userPrompt };
}
