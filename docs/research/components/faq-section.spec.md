# FAQ Section Specification

## Overview
- **Target file:** `src/components/FaqSection.tsx`
- **Interaction model:** click-driven accordion (expand/collapse)

## DOM Structure
```
<section> (w-full, bg-[#f5f8ff], py-24)
  <!-- Gradient transition: dark→light at top -->
  <div> (absolute top-0 left-0 right-0, h-[300px], bg-gradient-to-b from-[#000812] to-[#f5f8ff])

  <div> (max-w-[800px], mx-auto, text-center, mb-12)
    <h2 style="color:#4d96ff; font-size:20px; font-weight:500">Frequently Asked Questions</h2>
    <p style="color:#666; font-size:16px; mt-2">Still have questions about Webild?</p>
  </div>

  <div> (max-w-[800px], mx-auto, flex flex-col, gap-2)
    [5 accordion items:]
    <div> (white-box rounded-[13px], overflow-hidden)
      <button> (w-full, flex items-center justify-between, p-5, text-left, cursor-pointer)
        <span> (font-size:17px, font-weight:500, color:#171717) — question
        <div> (w-8 h-8, rounded-full, bg-[#e8f0ff], flex items-center justify-center)
          <span> (+ or − icon, color:#3080ff)
      <div> (overflow-hidden, max-height: 0 or auto)
        <p> (px-5 pb-5, font-size:15px, color:#555, line-height:1.6) — answer
    </div>
  </div>
</section>
```

## Computed Styles

### Section
- background: #f5f8ff
- padding: 96px 0

### FAQ accordion item
- background: white/white-box gradient
- border-radius: 13px
- box-shadow: rgba(234,238,248,0.35) 0px 4px 4px 1px
- margin-bottom: 8px

### Question button
- width: 100%
- display: flex
- justify-content: space-between
- align-items: center
- padding: 20px
- text-align: left
- font-size: 17px
- font-weight: 500
- color: #171717

### Expand icon container
- width: 32px, height: 32px
- border-radius: 50%
- background: #e8f0ff
- display: flex, align-items: center, justify-content: center
- color: #3080ff

### Answer text
- padding: 0 20px 20px
- font-size: 15px
- color: #555555
- line-height: 1.6

## States & Behaviors

### Accordion
- One item open at a time (or multiple — implement as multiple-open)
- Click question → toggle answer visibility
- + icon becomes − when open
- Implementation: `useState<number | null>` for openIndex

## FAQ Content (verbatim)

**Q1:** What is Webild and how does it work?
**A1:** Webild is an AI-powered website builder that lets you create fully functional, professional websites with a single prompt. You describe what you want — and our AI handles the layout, content, visuals, and deployment automatically.

**Q2:** What can I build with Webild?
**A2:** Anything from personal portfolios to e-commerce stores, landing pages, or business websites. Each project is built using real, production-grade code — not templates — so your site is fast, customizable, and ready to launch.

**Q3:** How does Webild's pricing work?
**A3:** You can start for free to generate your website and preview it. Publishing requires a paid plan, which unlocks your custom domain, analytics, integrations, and ongoing AI-powered editing.

**Q4:** Do I need design or coding experience to use Webild?
**A4:** No. Webild is built for founders, creators, and small teams who want a professional website without technical setup. Just describe your idea — Webild does the rest.

**Q5:** Can I connect my own domain?
**A5:** Yes. You can buy a new domain directly through Webild or connect one you already own. Once connected, your site will go live on your own URL with SSL protection included.

**Q6:** Does Webild host my website?
**A6:** Yes. Every site built with Webild is automatically hosted on global, high-performance servers through Vercel infrastructure — the same stack used by companies like Notion and OpenAI. No setup required.

**Q7:** Can I edit or update my site after publishing?
**A7:** Absolutely. You can edit any part of your website — text, visuals, layout, or even the entire structure — using simple AI prompts or manual section replacement. Every change is instant.

## Responsive
- Desktop: 800px max-width centered
- Mobile: full width with 16px padding
