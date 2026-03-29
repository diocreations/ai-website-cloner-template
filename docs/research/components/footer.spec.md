# Footer Section Specification

## Overview
- **Target file:** `src/components/Footer.tsx`
- **Interaction model:** static

## DOM Structure
```
<footer> (w-full, footer-blue, relative, overflow-hidden, rounded-t-[13px], pt-16, pb-12)
  <!-- Giant Webild wordmark (positioned behind content) -->
  <div> (absolute bottom-0 left-0 right-0, flex items-end justify-center, pointer-events-none, z-0)
    <span style="font-size:clamp(120px,20vw,240px); font-weight:700; color:rgba(255,255,255,0.25); line-height:0.85; letter-spacing:-0.02em; user-select:none">
      Webild
    </span>
  </div>

  <!-- Link columns (above wordmark) -->
  <div> (relative z-10, w-content, mx-auto, grid grid-cols-3 gap-8, pb-8)
    <!-- Column 1: Site pages -->
    <div> (flex flex-col gap-3)
      <a href="#"> (flex items-center gap-2, color:white, font-size:15px)
        <span style="color:rgba(255,255,255,0.6)">›</span>
        How It Works
      </a>
      <a href="#"> ... Features </a>
      <a href="#"> ... FAQ </a>
      <a href="#"> ... Pricing </a>
    </div>

    <!-- Column 2: Social -->
    <div> (flex flex-col gap-3)
      <a href="#"> ... X (Twitter) </a>
      <a href="#"> ... LinkedIn </a>
      <a href="#"> ... Instagram </a>
      <a href="#"> ... Discord </a>
    </div>

    <!-- Column 3: Legal -->
    <div> (flex flex-col gap-3)
      <a href="#"> ... Privacy Policy </a>
      <a href="#"> ... Terms of Service </a>
      <a href="#"> ... Cookie Policy </a>
      <a href="#"> ... Support </a>
    </div>
  </div>
</footer>
```

## Computed Styles

### Footer
- background: linear-gradient(rgb(69, 145, 252) 16.5%, rgb(109, 173, 248) 101.15%)
- border-radius: 13px 13px 0 0
- position: relative
- overflow: hidden
- padding: 64px 0 0

### Giant wordmark
- font-size: clamp(120px, 20vw, 240px)
- font-weight: 700
- color: rgba(255, 255, 255, 0.25)
- line-height: 0.85
- letter-spacing: -0.03em
- position: absolute
- bottom: 0
- text-align: center
- width: 100%
- pointer-events: none
- z-index: 0

### Link columns grid
- display: grid
- grid-template-columns: repeat(3, 1fr)
- gap: 32px
- position: relative
- z-index: 10
- padding-bottom: 32px

### Footer link
- display: flex
- align-items: center
- gap: 8px
- color: rgba(255, 255, 255, 0.9)
- font-size: 15px
- text-decoration: none
- transition: color 0.2s

### Link arrow prefix
- color: rgba(255, 255, 255, 0.5)
- font-size: 16px
- content: "›"

## Text Content (verbatim)

Column 1 (left):
- How It Works
- Features
- FAQ
- Pricing

Column 2 (center):
- X (Twitter)
- LinkedIn
- Instagram
- Discord

Column 3 (right):
- Privacy Policy
- Terms of Service
- Cookie Policy
- Support

## Responsive
- Desktop: 3 columns, giant wordmark ~240px
- Mobile: 1 or 2 column layout, wordmark ~120px
