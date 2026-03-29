# How It Works Section Specification

## Overview
- **Target file:** `src/components/HowItWorks.tsx`
- **Interaction model:** static

## DOM Structure
```
<section> (w-full, bg-[#f5f8ff], py-20)
  <div> (w-content, mx-auto)
    <!-- Header row -->
    <div> (flex items-end justify-between, mb-12)
      <div>
        <p class="section-subheading">How It Works</p>
        <h2 class="section-heading">Build and launch your<br/>website in minutes</h2>
      </div>
      <button class="btn-blue">Get Started</button>
    </div>

    <!-- 3-column cards -->
    <div> (grid grid-cols-3 gap-5)
      [3 step cards:]
      <div> (white-box rounded-[13px], overflow-hidden)
        <div> (p-0, aspect-video or custom height ~360px, overflow-hidden, bg-[#f0f5ff])
          <img src="/landing/flow/flowcard1.webp" fill object-cover object-top />
        </div>
        <div> (p-5)
          <p> (font-size: 15px, color: #171717)
            <strong>Start with a single prompt</strong>
            <span style="color:#666"> and watch Webild turn your idea into a professional site tailored to your needs.</span>
          </p>
        </div>
      </div>
      ... (repeat for cards 2 and 3)
    </div>
  </div>
</section>
```

## Computed Styles

### Section
- background: #f5f8ff
- padding: 80px 0

### Step card
- background: white (via white-box gradient)
- border-radius: 13px
- box-shadow: rgba(234,238,248,0.35) 0px 4px 4px 1px
- overflow: hidden

### Card image area
- background: #f0f4ff (light blue tint)
- height: ~340px
- overflow: hidden

### Card text area
- padding: 20px
- font-size: 15px
- line-height: 1.5

### Bold text in description
- font-weight: 600
- color: #171717

### Light text in description
- color: #666666

## Per-Card Content (verbatim)

### Card 1
- Image: `public/landing/flow/flowcard1.webp`
- Text: **Start with a single prompt** and watch Webild turn your idea into a professional site tailored to your needs.

### Card 2
- Image: `public/landing/flow/flowcard2.webp`
- Text: **Customize anything** on your site with a single click. Edit text, swap images, and move elements so everything feels made for you.

### Card 3
- Image: `public/landing/flow/flowcard3.webp`
- Text: **Launch your site** in seconds with your own domain. Enjoy free built in hosting and go live without ever leaving Webild.

## Responsive
- Desktop: 3 columns
- Mobile: 1 column stacked
