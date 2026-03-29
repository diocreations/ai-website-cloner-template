# Webild.io — Page Topology

## Overall Layout
- Single page, vertical scroll
- **Lenis** smooth scroll active
- No scroll-snap
- Body background: `#f5f8ff`
- Content max-width: 1152px, centered

## Section Order (top to bottom)

1. **Navbar** (fixed overlay, z-50)
   - Floating pill container, positioned top-5
   - Always on top of all sections
   - Background adapts for dark sections (opaque black overlay transitions in)

2. **Hero** (flow content)
   - Full-bleed background image (bgtest2.webp) with mask-fade-bottom
   - Badge → Heading → Prompt Input → Template cards carousel
   - Background: transparent (shows body bg + bg image)
   - ~700px tall

3. **Templates Gallery** (flow content)
   - Background: `#f5f8ff`
   - Section subheading + heading + CTA button
   - Horizontal card carousel with arrows
   - ~800px tall

4. **How It Works** (flow content)
   - Background: `#f5f8ff`
   - 3-column cards
   - ~700px tall

5. **Domain Section** (dark, flow content)
   - Gradient transition FROM `#f5f8ff` TO `#000812`
   - Center-aligned text + search input
   - ~600px tall

6. **Power Your Business** (dark, flow content)
   - Background: `#000812`
   - Tabs + image carousel
   - ~900px tall

7. **Brand Section** (light, flow content)
   - Background transitions dark → light/white
   - Two-column layout: image mosaic + floating logos
   - ~700px tall

8. **Scale/Intelligence Section** (dark, flow content)
   - Background transitions back to `#000812`
   - Two feature cards
   - ~700px tall

9. **FAQ Section** (light, flow content)
   - Transition from dark → light (`#f5f8ff`)
   - Accordion list, centered layout
   - ~800px tall

10. **Footer** (flow content)
    - Blue gradient background with rounded top
    - Giant "Webild" wordmark + 3-column link grid
    - ~500px tall

## Z-index Layers
- Navbar: z-50 (topmost)
- Content sections: z-0
- Section bg images: z-10 negative (behind content)
