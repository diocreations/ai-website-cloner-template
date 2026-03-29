# Scale Without Changing Platforms Section Specification

## Overview
- **Target file:** `src/components/ScaleSection.tsx`
- **Interaction model:** static

## DOM Structure
```
<section> (w-full, bg-[#000812], py-20, text-white)
  <!-- Gradient transition: light→dark at top -->
  <div> (absolute top-0 left-0 right-0, h-[300px], bg-gradient-to-b from-[#f5f8ff] to-[#000812], pointer-events-none)

  <div> (w-content, mx-auto, relative, z-10)
    <!-- Header row -->
    <div> (flex items-end justify-between, mb-12)
      <div>
        <p class="section-subheading" style="color:#4d96ff">Built-In Intelligence</p>
        <h2 class="section-heading" style="color:white">Scale Without Changing Platforms</h2>
      </div>
      <button class="btn-blue">Get Started</button>
    </div>

    <!-- Two feature cards -->
    <div> (grid grid-cols-2 gap-5)
      <!-- Card 1: Analytics dashboard -->
      <div> (rounded-[16px], overflow-hidden, bg-[#0a1628], border border-white/10)
        <img src="/landing/features/features1.webp" width=full aspect-video object-cover />
        <div> (p-5)
          <p style="color:white; font-size:16px; font-weight:500">Track real-time visitors, and performance for every live website.</p>
        </div>
      </div>

      <!-- Card 2: Google Lighthouse -->
      <div> (rounded-[16px], overflow-hidden, bg-[#0a1628], border border-white/10)
        <img src="/landing/features/features2.webp" width=full aspect-video object-cover />
        <div> (p-5)
          <p style="color:white; font-size:16px; font-weight:500">AI-driven SEO optimization that boosts your sites traffic and reach.</p>
        </div>
      </div>
    </div>
  </div>
</section>
```

## Computed Styles

### Section
- background: #000812
- padding: 80px 0 (plus top padding for gradient overlay)
- color: white

### Feature card
- border-radius: 16px
- overflow: hidden
- background: #0a1628 (slightly lighter than portal dark)
- border: 1px solid rgba(255,255,255,0.08)

### Card image
- width: 100%
- aspect-ratio: 16/10
- object-fit: cover

### Card text area
- padding: 20px
- font-size: 16px
- color: white

## Per-Card Content (verbatim)

### Card 1
- Image: `public/landing/features/features1.webp`
- Text: "Track real-time visitors, and performance for every live website."

### Card 2
- Image: `public/landing/features/features2.webp`
- Text: "AI-driven SEO optimization that boosts your sites traffic and reach."

## Text Content (verbatim)
- Subheading: "Built-In Intelligence"
- Heading: "Scale Without Changing Platforms"
- CTA: "Get Started"

## Responsive
- Desktop: 2 columns
- Mobile: 1 column stacked
