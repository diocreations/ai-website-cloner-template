# Bring Your Brand To Life Section Specification

## Overview
- **Target file:** `src/components/BrandSection.tsx`
- **Interaction model:** static

## DOM Structure
```
<section> (w-full, relative, py-20, bg-[#f5f8ff])
  <!-- Gradient transition: dark→light at top -->
  <div> (absolute top-0 left-0 right-0, h-[300px], bg-gradient-to-b from-[#000812] to-[#f5f8ff], -z-10)

  <div> (w-content, mx-auto)
    <!-- Header row -->
    <div> (flex items-end justify-between, mb-12)
      <div>
        <p class="section-subheading">Make it uniquely yours</p>
        <h2 class="section-heading">Bring Your Brand To Life</h2>
      </div>
      <button class="btn-blue">Get Started</button>
    </div>

    <!-- Two-column content -->
    <div> (grid grid-cols-2 gap-8)
      <!-- Left: image mosaic/grid -->
      <div> (relative, rounded-[16px], overflow-hidden, bg-gradient-to-br from-[#e8f0ff] to-[#c8d8ff], aspect-square)
        <img src="/landing/brand/brand1.webp" fill object-cover />
      </div>

      <!-- Right: floating app icons + feature cards -->
      <div> (relative, flex flex-col gap-4, justify-center)
        <img src="/landing/brand/brand2.webp" fill or large image />

        <!-- Floating logos (positioned absolutely over right column) -->
        <div> (absolute, top-10, right-0, w-[80px] h-[80px], rounded-[18px], overflow-hidden, shadow-lg)
          <!-- Perplexity icon: purple starburst -->
          <div style="background:#8b5cf6; border-radius:18px; width:80px; height:80px; display:flex; align-items:center; justify-content:center">
            <svg> (white starburst/perplexity icon)
          </div>
        </div>
        <div> (absolute, bottom-20, right-16, w-[64px] h-[64px], rounded-[14px], overflow-hidden, shadow-lg)
          <!-- Leaf/nature app: teal/green -->
          <div style="background:white; border-radius:14px; box-shadow:0 4px 20px rgba(0,0,0,0.15)">
            <img> (brand icon/logo)
          </div>
        </div>
      </div>
    </div>
  </div>
</section>
```

## Computed Styles

### Section
- background: #f5f8ff (transitions from dark above)
- padding: 80px 0

### Left image column
- border-radius: 16px
- overflow: hidden
- background: gradient blue (serves as fallback)
- aspect-ratio: square-ish

### Right column
- position: relative
- display: flex
- flex-direction: column
- justify-content: center
- gap: 16px

### Floating icon cards
- position: absolute
- border-radius: 18px
- box-shadow: 0 8px 32px rgba(0,0,0,0.15)
- Perplexity icon: 80x80px, purple (#8b5cf6) background
- Leaf icon: 64x64px, white background

## Text Content (verbatim)
- Subheading: "Make it uniquely yours"
- Heading: "Bring Your Brand To Life"
- CTA: "Get Started"

## Assets
- Left image: `public/landing/brand/brand1.webp`
- Right image: `public/landing/brand/brand2.webp`

## Responsive
- Desktop: 2 columns
- Mobile: 1 column stacked
