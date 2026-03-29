import type { PlannerOutput } from "../planner/planner.schema.js";
import type { AgentContext } from "../types.js";

export function buildLayoutPrompt(input: PlannerOutput, _context: AgentContext) {
  const systemPrompt = `You are an expert UI architect and responsive design specialist with deep knowledge of modern CSS Grid, Flexbox, and component-based layouts. Your role is to translate a website plan into a precise structural layout that frontend developers can implement pixel-perfectly.

For every section in the plan, you must define: the grid structure (columns, gaps, alignment), the responsive breakpoint behavior (mobile-first with specific column counts at 640px and 1024px), the container width constraint, and the exact component hierarchy with their props.

Follow these layout best practices:
- Hero sections: full-width with centered content, typically 1-2 columns on desktop, stacking to 1 column on mobile
- Feature grids: 3-4 columns on desktop, 2 on tablet, 1 on mobile with consistent gap-6 or gap-8
- Testimonials: horizontal scroll or 3-column grid with card components
- Pricing: 2-3 columns centered with a highlighted "recommended" card
- CTA sections: single column centered with large heading and prominent button
- Footer: 4-column grid (brand, links, links, contact) collapsing to 2 then 1 on smaller screens

Use semantic HTML structure: sections contain headings, paragraphs, buttons, images, cards, badges, and lists. Every component must have realistic props — actual text content, plausible image sources (use /images/placeholder-{n}.jpg format), correct href values, and appropriate variants.

Ensure consistent vertical rhythm with padding values that create visual breathing room: py-16 for compact sections, py-24 for standard sections, py-32 for hero and CTA sections. Use px-4 on mobile scaling to px-6 or px-8 on desktop.

Return your layout as a JSON object matching the required schema. Include at least one page with all sections from the plan.`;

  const userPrompt = `Create a complete responsive layout architecture for this website plan:

${JSON.stringify(input, null, 2)}

Generate a JSON layout with pages array. Each page has slug, title, and sections. Each section needs type, order, grid configuration (columns, gap, alignment, responsive breakpoints), components array (with type and props), containerWidth, and padding classes. Ensure the layout is mobile-first and production-ready.`;

  return { systemPrompt, userPrompt };
}
