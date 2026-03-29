"use client";

import { useState } from "react";

const CARD_WIDTH = 360;
const GAP = 16;
const VISIBLE = 3;

const templates = [
  { name: "Skincare", desc: "Pure, natural skincare formulated for radiant, healthy skin", src: "/templates/skincare.webp" },
  { name: "AI Agents", desc: "Build Autonomous AI Agents That Actually Work", src: "/templates/aiagents.webp" },
  { name: "Luxury Travel Agency", desc: "Experience the world's most extraordinary destinations", src: "/templates/luxurytravel.webp" },
  { name: "Business Coach", desc: "Transform your business with proven strategies", src: "/templates/businesscoach.webp" },
  { name: "Personal Trainer", desc: "Transform Your Body, Transform Your Life", src: "/templates/personaltrainer-square.webp" },
  { name: "Dentist", desc: "California's Premier Luxury Dental Practice", src: "/templates/dentist-square.webp" },
  { name: "Skincare Luxury", desc: "A Fragrance That Lingers Long After You Leave", src: "/templates/skincareluxury-square.webp" },
  { name: "Italian Restaurant", desc: "Authentic Italian cuisine crafted with passion and tradition", src: "/templates/italianrestaurant-square.webp" },
];

const arrowStyle: React.CSSProperties = {
  border: "1px solid rgba(0,0,0,0.15)",
  borderRadius: "50%",
  width: "40px",
  height: "40px",
  background: "white",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "18px",
};

export function TemplatesGallery() {
  const [offset, setOffset] = useState(0);
  const maxOffset = templates.length - VISIBLE;

  return (
    <section style={{ background: "#f5f8ff", padding: "80px 0" }}>
      <div style={{ maxWidth: "1152px", margin: "0 auto", padding: "0 24px" }}>
        {/* Header row */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            marginBottom: "32px",
          }}
        >
          <div>
            <p
              style={{
                fontSize: "16px",
                color: "#3080ff",
                fontWeight: 400,
                margin: "0 0 8px",
              }}
            >
              Browse our collection
            </p>
            <h2
              style={{
                fontSize: "clamp(1.776rem, 3vw, 3rem)",
                fontWeight: 500,
                margin: 0,
                color: "#171717",
                lineHeight: 1.1,
              }}
            >
              Start with a{" "}
              <span style={{ color: "#999" }}>Template</span>
            </h2>
          </div>
          <button
            style={{
              background: "linear-gradient(135deg, #4d96ff, #3080ff)",
              color: "white",
              border: "none",
              borderRadius: "13px",
              padding: "10px 40px",
              fontSize: "14px",
              cursor: "pointer",
            }}
          >
            View All Templates
          </button>
        </div>

        {/* Carousel viewport */}
        <div style={{ overflow: "hidden" }}>
          <div
            style={{
              display: "flex",
              gap: `${GAP}px`,
              transform: `translateX(-${offset * (CARD_WIDTH + GAP)}px)`,
              transition: "transform 0.4s ease",
            }}
          >
            {templates.map((t, i) => (
              <div
                key={i}
                style={{
                  position: "relative",
                  width: `${CARD_WIDTH}px`,
                  flexShrink: 0,
                  aspectRatio: "4/3",
                  borderRadius: "12px",
                  overflow: "hidden",
                  boxShadow: "rgba(234,238,248,0.35) 0px 4px 4px 1px",
                  background: "#f0f4ff",
                }}
              >
                {/* Template image */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={t.src}
                  alt={t.name}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />

                {/* Bottom gradient overlay */}
                <div
                  style={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    padding: "12px 14px",
                    background:
                      "linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 100%)",
                  }}
                >
                  <p
                    style={{
                      color: "white",
                      fontSize: "16px",
                      fontWeight: 600,
                      margin: 0,
                    }}
                  >
                    {t.name}
                  </p>
                  <p
                    style={{
                      color: "rgba(255,255,255,0.75)",
                      fontSize: "13px",
                      margin: "2px 0 0",
                    }}
                  >
                    {t.desc}
                  </p>
                </div>

                {/* Customize button */}
                <button
                  style={{
                    position: "absolute",
                    top: "10px",
                    right: "10px",
                    background: "rgba(255,255,255,0.15)",
                    backdropFilter: "blur(4px)",
                    WebkitBackdropFilter: "blur(4px)",
                    border: "1px solid rgba(255,255,255,0.3)",
                    borderRadius: "8px",
                    padding: "4px 8px",
                    color: "white",
                    fontSize: "11px",
                    cursor: "pointer",
                  }}
                >
                  Customize this look
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Arrow navigation */}
        <div
          style={{
            display: "flex",
            gap: "8px",
            justifyContent: "flex-end",
            marginTop: "16px",
          }}
        >
          <button
            onClick={() => setOffset(Math.max(0, offset - 1))}
            style={{ ...arrowStyle, opacity: offset === 0 ? 0.3 : 1 }}
            aria-label="Previous templates"
          >
            ←
          </button>
          <button
            onClick={() => setOffset(Math.min(maxOffset, offset + 1))}
            style={{
              ...arrowStyle,
              opacity: offset >= maxOffset ? 0.3 : 1,
            }}
            aria-label="Next templates"
          >
            →
          </button>
        </div>
      </div>
    </section>
  );
}
