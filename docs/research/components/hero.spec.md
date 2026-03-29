# Hero Section Specification

## Overview
- **Target file:** `src/components/HeroSection.tsx`
- **Interaction model:** static layout + cycling placeholder text in prompt input

## DOM Structure
```
<section> (relative, full-width, min-h-screen-ish, overflow-hidden)
  <!-- Background image (absolutely positioned behind) -->
  <div> (absolute inset-0, -z-10, overflow-hidden, mask-fade-bottom)
    <img src="/images/bgtest2.webp" alt="Background" object-fit="cover" fill />
  </div>

  <!-- Content (centered column) -->
  <div> (w-content, mx-auto, flex flex-col items-center, pt-[120px] pb-[80px], gap-4, text-center)
    <!-- Badge -->
    <button> (rounded-full, white-box, pl-3 pr-1 py-1, flex items-center gap-2)
      <span> ("Templates Are Free" — colored: "Templates" teal, "Are" pink, "Free" text)
      <span> (arrow icon, dark circle bg, 28px)
    </button>

    <!-- Heading -->
    <h1> (font-size: 72px, font-weight: 500, color: #000, line-height: 1, letter-spacing: -0.02em)
      Idea to website
    </h1>

    <!-- Prompt card -->
    <div> (w-[792px] glass-box p-5, rounded-[13px], backdrop-blur-sm)
      <textarea> (resize-none, w-full, bg-transparent, border-none, outline-none, text-[18px], placeholder cycles)
        placeholder cycling: "Create a high-converting website for my AI agency" | "Build a website for my italian restaurant with modern design" | "Create a premium website for my website development agency"
      </textarea>
      <div> (flex items-center justify-between, mt-3)
        <div> (flex items-center gap-2)
          <span> (sparkle icon, gray) + <span>Enhance prompt</span> (text-sm, color: #aaa)
        </div>
        <div> (flex items-center gap-2)
          <button> (+ icon, gray, 28px circle)
          <button> (mic icon, gray, 28px circle)
          <button> (send icon, blue circle: bg #3080ff, 36px, white arrow-up icon)
        </div>
      </div>
    </div>

    <!-- Template preview cards row -->
    <div> (flex gap-3, overflow-hidden, mask-fade-sides, mt-4)
      [4 template cards cycling/scrolling]
      Each card: (relative, w-[180px] aspect-4/3, white-box rounded-[11px], overflow-hidden)
        <img> (fill, object-cover)
        <div> (absolute bottom-0 left-0 right-0, px-3 py-2, bg-black/30, backdrop-blur-sm)
          <p> (text-sm, color:white, font-weight:500) — template name
          <span> (wand icon, white, 14px) — top-right corner
    </div>
  </div>
</section>
```

## Computed Styles (exact values)

### Section container
- position: relative
- padding-top: 120px
- padding-bottom: 80px
- overflow: hidden
- background: transparent (body bg shows through)

### Background image container
- position: absolute
- inset: 0
- z-index: -10
- overflow: hidden
- mask-image: linear-gradient(black 0%, black 50%, black 60%, transparent 100%)

### Heading (h1)
- font-size: 72px
- font-weight: 500
- color: rgb(0, 0, 0)
- line-height: 72px (1:1)
- font-family: "Inter Tight"
- text-align: center

### Prompt card
- width: 792px (w-content-width ~= 792px here)
- background: rgba(255, 255, 255, 0.25)
- border: 1px solid rgba(255, 255, 255, 0.15)
- border-radius: 13px
- backdrop-filter: blur(4px)
- padding: 16px

### Textarea
- font-size: 18px
- color: rgb(23, 23, 23)
- background: transparent
- border: none
- outline: none
- resize: none
- width: 100%

### Send button
- background: #3080ff
- border-radius: 50%
- width: 36px, height: 36px
- color: white

### Badge
- border-radius: 9999px
- background: linear-gradient(#f5f8ff -35%, #f9fbff 65%)
- box-shadow: rgba(234,238,248,0.35) 0 4px 4px 1px
- padding: 3px 3px 3px 10px
- display: flex, gap: 6px, align-items: center
- font-size: 14px, color: #171717

### Badge text colors
- "Templates" → color: #06b6d4 (cyan/teal)
- "Are" → color: #f43f5e (pink/rose)
- "Free" → color: #171717

### Template preview card
- width: 180px
- aspect-ratio: 4/3
- border-radius: 11px
- overflow: hidden
- box-shadow: rgba(234,238,248,0.35) 0 4px 4px 1px

## States & Behaviors

### Placeholder cycling
- Textarea placeholder rotates through 3+ example prompts every ~3s
- Implementation: useState + useEffect with setInterval, fade transition on opacity
- Prompts: "Create a high-converting website for my AI agency", "Build a website for my italian restaurant with modern design", "Create a premium website for my website development agency"

### Template card auto-scroll
- Cards scroll/animate horizontally (marquee effect)
- Implementation: CSS animation `@keyframes` marquee scrolling left

## Assets
- Background: `public/images/bgtest2.webp` (1920x1280)
- Template cards: `public/templates/skincare.webp`, `aiagents.webp`, `luxurytravel.webp`, `businesscoach.webp`

## Text Content (verbatim)
- Badge: "Templates Are Free"  ("Templates" teal, "Are" pink, "Free" dark)
- Heading: "Idea to website"
- Subtext: "Select any part of your site to update it instantly."
- Placeholder examples: "Create a high-converting website for my AI agency", "Build a website for my italian restaurant with modern design"
- Bottom bar: "Enhance prompt" | + | mic | send

## Responsive
- Desktop: 1440px — card 792px wide
- Mobile: card becomes ~90vw, heading ~48px
