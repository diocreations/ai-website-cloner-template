# Domain Section Specification

## Overview
- **Target file:** `src/components/DomainSection.tsx`
- **Interaction model:** static (search input is non-functional UI)

## DOM Structure
```
<section> (w-full, relative, overflow-hidden)
  <!-- Gradient transition overlay (white→dark) -->
  <div> (absolute top-0 left-0 right-0, h-[200px], bg-gradient-to-b from-[#f5f8ff] to-transparent, z-10)

  <!-- Dark section content -->
  <div> (bg-[#000812], py-32, text-center)
    <p class="section-subheading" style="color:#4d96ff">Find the perfect domain</p>
    <h2> (font-size: 56px, font-weight: 500, color: white, mt-3, mb-8)
      Secure Your Own Domain Today
    </h2>

    <!-- Domain search input -->
    <div> (w-[720px], mx-auto, bg-white, border-radius: 13px, flex items-center, px-5, py-4, gap-3)
      <svg> (search icon, color:#aaa, w-5 h-5)
      <input> (flex-1, bg-transparent, border-none, outline-none, text-[18px], color:#171717)
        placeholder: "coffeeshop.cafe" cycling through examples
      <button> (arrow-up-right icon, color:#aaa, w-6 h-6)
    </div>

    <!-- Transfer link -->
    <p> (mt-4, font-size: 14px, color: rgba(255,255,255,0.5))
      Already Have One?
      <a style="color:rgba(255,255,255,0.8); text-decoration:underline">Transfer Your Domain</a>
    </p>
  </div>
</section>
```

## Computed Styles

### Dark section container
- background: #000812
- padding: 200px 0 120px (top padding accounts for gradient overlay)
- text-align: center

### Heading
- font-size: 56px (clamp around --text-5xl range)
- font-weight: 500
- color: white
- line-height: 1.1

### Subheading
- color: #4d96ff
- font-size: var(--text-section-subheadline) ≈ 20px

### Domain search box
- width: 720px
- background: white
- border-radius: 13px
- padding: 16px 20px
- display: flex, align-items: center, gap: 12px
- box-shadow: 0 4px 24px rgba(0,0,0,0.3)

### Input
- font-size: 18px
- color: #171717
- flex: 1
- background: transparent
- border: none, outline: none

## Gradient Transition
- The section above (How It Works, light bg) transitions via a gradient overlay
- Use: top section ends with `pb-0`, this section starts with gradient overlay:
  `background: linear-gradient(to bottom, #f5f8ff 0%, #000812 100%)` in a ~300px tall transition div

## Text Content (verbatim)
- Subheading: "Find the perfect domain"
- Heading: "Secure Your Own Domain Today"
- Input placeholder examples: "coffeeshop.cafe", "creativestudio.dev", "myaistartup.com" (cycles)
- Footer link: "Already Have One? Transfer Your Domain"

## Responsive
- Desktop: 720px wide input
- Mobile: full width input, heading 36px
