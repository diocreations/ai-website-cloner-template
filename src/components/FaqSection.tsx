"use client";
import { useState } from "react";

const faqs = [
  {
    q: "What is Webild and how does it work?",
    a: "Webild is an AI-powered website builder that lets you create fully functional, professional websites with a single prompt. You describe what you want — and our AI handles the layout, content, visuals, and deployment automatically.",
  },
  {
    q: "What can I build with Webild?",
    a: "Anything from personal portfolios to e-commerce stores, landing pages, or business websites. Each project is built using real, production-grade code — not templates — so your site is fast, customizable, and ready to launch.",
  },
  {
    q: "How does Webild's pricing work?",
    a: "You can start for free to generate your website and preview it. Publishing requires a paid plan, which unlocks your custom domain, analytics, integrations, and ongoing AI-powered editing.",
  },
  {
    q: "Do I need design or coding experience to use Webild?",
    a: "No. Webild is built for founders, creators, and small teams who want a professional website without technical setup. Just describe your idea — Webild does the rest.",
  },
  {
    q: "Can I connect my own domain?",
    a: "Yes. You can buy a new domain directly through Webild or connect one you already own. Once connected, your site will go live on your own URL with SSL protection included.",
  },
  {
    q: "Does Webild host my website?",
    a: "Yes. Every site built with Webild is automatically hosted on global, high-performance servers through Vercel infrastructure — the same stack used by companies like Notion and OpenAI. No setup required.",
  },
  {
    q: "Can I edit or update my site after publishing?",
    a: "Absolutely. You can edit any part of your website — text, visuals, layout, or even the entire structure — using simple AI prompts or manual section replacement. Every change is instant.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div style={{ position: 'relative' }}>
      {/* Gradient: dark → light */}
      <div style={{ height: '300px', background: 'linear-gradient(to bottom, #000812 0%, #f5f8ff 100%)' }} />

      <section style={{ background: '#f5f8ff', padding: '0 0 96px' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '0 24px' }}>

          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 style={{ fontSize: 'clamp(1.4rem,2vw,2rem)', fontWeight: 500, color: '#4d96ff', margin: '0 0 12px' }}>
              Frequently Asked Questions
            </h2>
            <p style={{ fontSize: '16px', color: '#666', margin: 0 }}>
              Still have questions about Webild?
            </p>
          </div>

          {/* Accordion items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {faqs.map((faq, i) => (
              <div key={i} style={{
                background: 'linear-gradient(#f5f8ff -35%, #f9fbff 65%)',
                boxShadow: 'rgba(234,238,248,0.35) 0px 4px 4px 1px',
                borderRadius: '13px', overflow: 'hidden',
              }}>
                <button
                  onClick={() => setOpenIndex(openIndex === i ? null : i)}
                  style={{
                    width: '100%', display: 'flex', alignItems: 'center',
                    justifyContent: 'space-between', padding: '20px',
                    textAlign: 'left', background: 'transparent', border: 'none',
                    cursor: 'pointer', gap: '16px',
                  }}
                >
                  <span style={{ fontSize: '17px', fontWeight: 500, color: '#171717' }}>
                    {faq.q}
                  </span>
                  <div style={{
                    width: '32px', height: '32px', flexShrink: 0,
                    borderRadius: '50%', background: '#e8f0ff',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#3080ff" strokeWidth="2.5">
                      {openIndex === i
                        ? <path d="M5 12h14"/>
                        : <path d="M12 5v14M5 12h14"/>
                      }
                    </svg>
                  </div>
                </button>

                {openIndex === i && (
                  <div style={{ padding: '0 20px 20px' }}>
                    <p style={{ margin: 0, fontSize: '15px', color: '#555', lineHeight: '1.6' }}>
                      {faq.a}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
