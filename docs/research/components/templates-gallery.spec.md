# Templates Gallery Section Specification

## Overview
- **Target file:** `src/components/TemplatesGallery.tsx`
- **Interaction model:** click-driven (prev/next arrow buttons)

## DOM Structure
```
<section> (w-full, bg-[#f5f8ff], py-20)
  <div> (w-content, mx-auto)
    <!-- Header row -->
    <div> (flex items-end justify-between, mb-8)
      <div>
        <p class="section-subheading">Browse our collection</p>
        <h2 class="section-heading">Start with a <span style="color:#999">Template</span></h2>
      </div>
      <button class="btn-blue">View All Templates</button>
    </div>

    <!-- Gallery carousel -->
    <div> (relative, overflow-hidden)
      <div> (flex gap-4, transition-transform, will-change:transform)
        [8 template cards, each:]
        <div> (relative, w-[360px], aspect-4/3, white-box rounded-[12px], overflow-hidden, shrink-0)
          <img src="/templates/[name].webp" fill object-cover />
          <!-- Overlay bottom bar -->
          <div> (absolute bottom-0 left-0 right-0, p-3, bg-gradient-to-t from-black/60 to-transparent)
            <div> (flex justify-between items-center)
              <div>
                <p style="color:white; font-weight:600; font-size:16px">Skincare</p>
                <p style="color:rgba(255,255,255,0.7); font-size:13px">Pure, natural skincare formulated for radiant, healthy skin</p>
              </div>
              <button> (Customize this look — wand icon, white, small)
            </div>
          </div>
        </div>
      </div>

      <!-- Nav arrows -->
      <div> (flex gap-2, justify-end, mt-4)
        <button> (← prev, circle border, 40px)
        <button> (→ next, circle border, 40px)
      </div>
    </div>
  </div>
</section>
```

## Computed Styles

### Section
- background: #f5f8ff
- padding: 80px 0

### Template card
- width: ~360px (fills ~1/3 of 1152px with gaps)
- aspect-ratio: 4/3 (height ~270px)
- border-radius: 12px
- overflow: hidden
- box-shadow: rgba(234,238,248,0.35) 0px 4px 4px 1px

### Heading "a Template" part
- The word "Template" appears in lighter gray color (~#999 or #aaa)
- "Start with a " is dark (#171717)

### "View All Templates" button
- background: linear-gradient(135deg, #4d96ff, #3080ff)
- color: white
- border-radius: 13px
- padding: 10px 40px
- font-size: 14px

### Arrow buttons
- border: 1px solid rgba(0,0,0,0.15)
- border-radius: 50%
- width: 40px, height: 40px
- background: white
- color: #171717

## Per-State Content (card data)
All 8 templates shown in gallery:
1. Skincare — "Pure, natural skincare formulated for radiant, healthy skin" — `/templates/skincare.webp`
2. AI Agents — "Build Autonomous AI Agents That Actually Work" — `/templates/aiagents.webp`
3. Luxury Travel Agency — "Experience the world's most extraordinary destinations" — `/templates/luxurytravel.webp`
4. Business Coach — "Transform your business with proven strategies" — `/templates/businesscoach.webp`
5. Personal Trainer — "Transform Your Body, Transform Your Life" — `/templates/personaltrainer-square.webp`
6. Dentist — "California's Premier Luxury Dental Practice" — `/templates/dentist-square.webp`
7. Skincare Luxury — "A Fragrance That Lingers Long After You Leave" — `/templates/skincareluxury-square.webp`
8. Italian Restaurant — "Authentic Italian cuisine crafted with passion and tradition" — `/templates/italianrestaurant-square.webp`

## Interaction
- Start showing first 3.x cards
- Click → shows next batch (simple index-based state)
- Implement as: `const [offset, setOffset] = useState(0)` with transform: translateX

## Responsive
- Desktop: 3 cards visible
- Mobile: 1 card visible, same arrow controls
