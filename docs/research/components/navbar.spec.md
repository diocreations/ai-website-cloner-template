# Navbar Specification

## Overview
- **Target file:** `src/components/Navbar.tsx`
- **Interaction model:** static display (scroll-driven dark overlay via CSS transition)

## DOM Structure
```
<nav> (fixed, inset-0, z-50, pointer-events-none)
  <div> (absolute inset-0, bg-black, pointer-events-auto, opacity-0 by default)
  <div> (pill container: absolute top-5 left-1/2 -translate-x-1/2, pointer-events-auto)
    <a href="/"> (logo)
      <img src="/brand/logo.svg" alt="Logo" width=67 height=21 />
    </a>
    <div> (nav links: flex gap-8)
      <a>Features</a>
      <a>FAQ</a>
      <a>Templates</a>
      <a>Pricing</a>
      <a>Docs</a>
    </div>
    <div> (CTA buttons: flex gap-2)
      <button>Log in</button>
      <button>Sign up</button>
    </div>
  </div>
</nav>
```

## Computed Styles

### nav (outer)
- position: fixed
- top: 0, left: 0, right: 0
- z-index: 50
- pointer-events: none
- background: transparent

### Pill Container
- position: absolute
- top: 20px (top-5 = 1.25rem ≈ 20px)
- left: 50%, transform: translateX(-50%)
- width: 1152px (--width-content)
- display: flex
- align-items: center
- justify-content: space-between
- padding: 0 16px (inner padding)
- height: 56px
- background: linear-gradient(#f5f8ff -35%, #f9fbff 65%)
- box-shadow: rgba(234, 238, 248, 0.35) 0px 4px 4px 1px
- border-radius: 13px
- pointer-events: auto

### Logo link
- display: flex
- align-items: center
- padding: 12px 16px

### Nav links (middle group)
- display: flex
- gap: 32px
- align-items: center

### Nav link item
- font-size: 14px
- color: rgb(23, 23, 23)
- font-weight: 400
- text-decoration: none
- transition: opacity 0.2s
- hover: opacity 0.6

### CTA buttons group
- display: flex
- gap: 8px
- align-items: center

### "Log in" button
- background: transparent
- color: rgb(23, 23, 23)
- border: 1px solid rgba(0,0,0,0.12)
- border-radius: 13px
- padding: 6px 20px
- font-size: 14px

### "Sign up" button
- background: linear-gradient(135deg, #4d96ff, #3080ff)
- color: white
- border: none
- border-radius: 13px
- padding: 6px 20px
- font-size: 14px

## Responsive Behavior
- **Desktop (1152px+):** Full pill with all links
- **Mobile:** Pill shrinks, links likely hidden (implement basic responsive: hide nav links below md)

## Assets
- Logo: `public/brand/logo.svg`

## Text Content
- Nav links: Features, FAQ, Templates, Pricing, Docs
- Buttons: Log in, Sign up
