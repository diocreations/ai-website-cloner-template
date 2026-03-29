# Webild.io — Behavior Bible

## Scroll Library
- **Lenis** smooth scroll is active (window.lenis truthy, `.lenis` class on html element after init)
- Install: `@studio-freight/lenis`
- Smooth scroll feels natural/inertial

## Navbar Behavior
- **Fixed** positioned (position: fixed, z-index: 50)
- Contains a floating **pill** container: `absolute top-5 left-1/2 -translate-x-1/2`
- Pill width: 1152px (matches content width)
- Pill background: gradient `linear-gradient(#f5f8ff -35%, #f9fbff 65%)` — matches body bg
- Pill box-shadow: `rgba(234,238,248,0.35) 0px 4px 4px 1px`
- Pill border-radius: 13px
- **Scroll behavior**: There is an `absolute inset-0 bg-black` element with `transition-all duration-500` — this appears for the dark sections (portal-dark background) to blend the nav
- No blur/backdrop-filter on default state

## Hero Section Behavior
- Background image is absolutely positioned, full bleed, with `mask-fade-bottom` applied
- Heading "Idea to website" is static (no scroll animation observed)
- Badge "Templates Are Free" cycles through text (it repeats 4x in the DOM suggesting a marquee/animation)
- Prompt input placeholder text **cycles** through different prompts (typewriter/rotation effect)
- Template preview cards below the input slide/scroll horizontally — appears to be an auto-scrolling carousel

## Templates Gallery Section (Start with a Template)
- White background (`#f5f8ff`)
- Header row: subheading on left, "View All Templates" CTA button on right
- Main gallery: horizontal carousel with **left/right arrow** navigation buttons
- Large card format: `aspect-4/3`, rounded corners (12px), white-box style
- Cards have a label overlay at the bottom (template name + description)
- Navigation: click-driven with prev/next arrows (NOT scroll-driven)

## How It Works Section
- White background
- 3-column card layout: each card shows a UI screenshot + caption
- Cards have white-box style with rounded corners
- Card images: flowcard1.webp, flowcard2.webp, flowcard3.webp
- Static layout (no scroll-driven animation observed)

## Domain Section (dark)
- Background: `#000812` (--color-portal-dark)
- Gradient transition from white → dark above this section
- Centered text layout: subheading + large heading + domain search input
- Domain input: white box, full-width-ish, search icon on left, arrow icon on right
- "Already Have One? Transfer Your Domain" link below

## Power Your Business Section (dark)
- Background: `#000812` continuing
- Header: subheading + large heading + tab pills (Sell / Book / Blog / Contact)
- **INTERACTION MODEL: CLICK-DRIVEN** — tabs switch displayed image/card
- Active tab: white background, dark text
- Inactive tabs: transparent, gray/white text
- Below tabs: large image carousel with 3 visible cards (businesscard1-4.webp)
- Dot indicator below carousel

## Bring Your Brand To Life Section (light→dark transition)
- Background transitions from dark → light blue gradient on this section
- Left side: image mosaic/grid (brand1.webp content)
- Right side: floating app icons (Perplexity, leaf app, cursor app etc.) — these are from brand2.webp or SVGs
- Subheading: "Make it uniquely yours" (blue)
- Heading: "Bring Your Brand To Life"
- "Get Started" CTA button

## Scale Without Changing Platforms Section (dark)
- Background: `#000812`
- Subheading: "Built-In Intelligence" (blue)
- Heading: "Scale Without Changing Platforms"
- Two feature cards below:
  1. Analytics dashboard (features1.webp) — Visitors/Page Views/Bounce Rate stats
  2. Google Lighthouse scores (features2.webp) — 99, 100, 98 scores
- "Get Started" CTA button

## FAQ Section (light)
- Transitions back to light `#f5f8ff`
- "Frequently Asked Questions" heading centered (blue)
- "Still have questions about Webild?" subtext
- Accordion items: click to expand/collapse
- 5 questions total

## Footer Section
- Blue gradient: `linear-gradient(#4591fc 16.5%, #6dadf8 101.15%)`
- Border radius top: 13px
- **Large "Webild" text** spanning full width, white, overlaid on blue
- 3 columns of links: left (site pages), center (social), right (legal)
- Link arrow icons (›) before each link

## Responsive Behavior
- Mobile breakpoint: 767px
- All font sizes switch to vw-based values
- Content stacks to single column
- Navbar pill shrinks/adjusts
