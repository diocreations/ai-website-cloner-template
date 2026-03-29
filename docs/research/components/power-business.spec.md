# Power Your Business Section Specification

## Overview
- **Target file:** `src/components/PowerBusiness.tsx`
- **Interaction model:** CLICK-DRIVEN tabs (Sell / Book / Blog / Contact)

## DOM Structure
```
<section> (w-full, bg-[#000812], py-20, text-white)
  <div> (w-content, mx-auto)
    <!-- Header + tabs row -->
    <div> (flex items-end justify-between, mb-10)
      <div>
        <p class="section-subheading" style="color:#4d96ff">Everything you need to grow online.</p>
        <h2 class="section-heading" style="color:white">Power Your Business</h2>
      </div>
      <!-- Tab pills -->
      <div> (flex gap-2, bg-[rgba(255,255,255,0.08)], rounded-full, p-1)
        <button data-active>Contact</button>  ← active: white bg
        <button>Sell</button>
        <button>Book</button>
        <button>Blog</button>
      </div>
    </div>

    <!-- Image cards carousel -->
    <div> (relative, overflow-hidden)
      <div> (flex gap-4, transition-transform)
        [3-4 large cards visible at a time]
        <div> (rounded-[16px], overflow-hidden, w-[440px], h-[320px], shrink-0, relative)
          <img src="/landing/business/businesscard[N].webp" fill object-cover />
        </div>
      </div>

      <!-- Dot indicators -->
      <div> (flex gap-2, justify-center, mt-5)
        <span> (w-6 h-1.5, bg-white, rounded-full)  ← active
        <span> (w-1.5 h-1.5, bg-white/30, rounded-full)  ← inactive
        ...
      </div>
    </div>
  </div>
</section>
```

## Computed Styles

### Section
- background: #000812
- padding: 80px 0
- color: white

### Tab container (pill group)
- background: rgba(255, 255, 255, 0.08)
- border-radius: 9999px
- padding: 4px

### Tab button - active (Contact)
- background: white
- color: #171717
- border-radius: 9999px
- padding: 8px 20px
- font-weight: 500
- font-size: 14px

### Tab button - inactive
- background: transparent
- color: rgba(255, 255, 255, 0.6)
- border-radius: 9999px
- padding: 8px 20px
- font-size: 14px

### Business card
- width: ~440px
- height: 320px
- border-radius: 16px
- overflow: hidden

### Dot indicator (active)
- width: 24px, height: 6px
- background: white
- border-radius: 3px

### Dot indicator (inactive)
- width: 6px, height: 6px
- background: rgba(255,255,255,0.3)
- border-radius: 50%

## Per-Tab Content
All 4 tabs show slightly different business card images. For our clone use these mappings:
- **Sell** → businesscard1.webp (commerce/product)
- **Book** → businesscard2.webp (booking/calendar)
- **Blog** → businesscard3.webp (blog/newsfeed)
- **Contact** → businesscard4.webp (contact form) ← default active

## Interaction
- Click tab → update active state + show corresponding cards
- Implement: `const [activeTab, setActiveTab] = useState('Contact')`
- Image shown changes per tab

## Text Content (verbatim)
- Subheading: "Everything you need to grow online."
- Heading: "Power Your Business"
- Tabs: Sell, Book, Blog, Contact

## Responsive
- Desktop: 3 cards visible in row
- Mobile: 1 card, tabs wrap to 2x2
