"use client";

import { useState, useEffect } from "react";

const placeholders = [
  "Create a high-converting website for my AI agency",
  "Build a website for my italian restaurant with modern design",
  "Create a premium website for my website development agency",
  "Build me a cool website",
];

const templates = [
  { name: "Real Estate", src: "/templates/luxurytravel.webp" },
  { name: "AI Agents", src: "/templates/aiagents.webp" },
  { name: "Skincare", src: "/templates/skincare.webp" },
  { name: "Business Coach", src: "/templates/businesscoach.webp" },
  { name: "Personal Trainer", src: "/templates/personaltrainer-square.webp" },
  { name: "Italian Restaurant", src: "/templates/italianrestaurant-square.webp" },
];

export function HeroSection() {
  const [currentPlaceholder, setCurrentPlaceholder] = useState(placeholders[0]);

  useEffect(() => {
    let i = 0;
    const t = setInterval(() => {
      i = (i + 1) % placeholders.length;
      setCurrentPlaceholder(placeholders[i]);
    }, 3000);
    return () => clearInterval(t);
  }, []);

  return (
    <section style={{ position: "relative", overflow: "hidden", paddingTop: "120px", paddingBottom: "0" }}>

      {/* Full-bleed background image */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
        zIndex: -10, overflow: "hidden",
        maskImage: "linear-gradient(black 0%, black 50%, black 60%, transparent 100%)",
        WebkitMaskImage: "linear-gradient(black 0%, black 50%, black 60%, transparent 100%)",
      }}>
        <img
          src="/images/bgtest2.webp"
          alt="Background"
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center" }}
        />
      </div>

      {/* Centered content column */}
      <div style={{
        maxWidth: "1152px",
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "16px",
        textAlign: "center",
        paddingBottom: "40px",
      }}>

        {/* Badge */}
        <button style={{
          borderRadius: "9999px",
          background: "linear-gradient(#f5f8ff -35%, #f9fbff 65%)",
          boxShadow: "rgba(234,238,248,0.35) 0px 4px 4px 1px",
          paddingTop: "3px",
          paddingBottom: "3px",
          paddingLeft: "10px",
          paddingRight: "3px",
          display: "flex",
          alignItems: "center",
          gap: "6px",
          border: "none",
          cursor: "pointer",
        }}>
          <span style={{ fontSize: "14px" }}>
            <span style={{ color: "#06b6d4" }}>Templates</span>
            {" "}<span style={{ color: "#f43f5e" }}>Are</span>
            {" "}<span style={{ color: "#171717" }}>Free</span>
          </span>
          {/* Arrow icon — dark circle */}
          <span style={{
            width: "28px", height: "28px", borderRadius: "50%",
            background: "#171717", display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <path d="M7 17L17 7M17 7H7M17 7v10" />
            </svg>
          </span>
        </button>

        {/* Heading */}
        <h1 style={{
          fontSize: "72px",
          fontWeight: 500,
          color: "#000",
          lineHeight: "1",
          letterSpacing: "-0.02em",
          margin: 0,
        }}>
          Idea to website
        </h1>

        {/* Prompt card */}
        <div style={{
          width: "792px",
          maxWidth: "100%",
          background: "rgba(255,255,255,0.25)",
          border: "1px solid rgba(255,255,255,0.15)",
          borderRadius: "13px",
          backdropFilter: "blur(4px)",
          WebkitBackdropFilter: "blur(4px)",
          padding: "16px",
        }}>
          <textarea
            value=""
            readOnly
            placeholder={currentPlaceholder}
            style={{
              resize: "none",
              width: "100%",
              background: "transparent",
              border: "none",
              outline: "none",
              fontSize: "18px",
              color: "#171717",
              minHeight: "56px",
              fontFamily: "inherit",
            }}
            rows={2}
          />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              {/* Sparkle icon */}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#aaa" strokeWidth="2">
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
              </svg>
              <span style={{ fontSize: "14px", color: "#aaa" }}>Enhance prompt</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              {/* + button */}
              <button style={{
                width: "28px", height: "28px", borderRadius: "50%",
                border: "1px solid rgba(0,0,0,0.12)", background: "transparent",
                cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2.5">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </button>
              {/* Mic button */}
              <button style={{
                width: "28px", height: "28px", borderRadius: "50%",
                border: "1px solid rgba(0,0,0,0.12)", background: "transparent",
                cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2">
                  <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8" />
                </svg>
              </button>
              {/* Send button */}
              <button style={{
                width: "36px", height: "36px", borderRadius: "50%",
                background: "#3080ff", border: "none",
                cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                  <path d="M12 19V5M5 12l7-7 7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>


      </div>

      {/* Template preview cards — infinite marquee (full-bleed, direct section child) */}
      <div style={{
        overflow: "hidden",
        maskImage: "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)",
        WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)",
        paddingBottom: "64px",
      }}>
        <div className="marquee-track">
          {[...templates, ...templates].map((t, i) => (
            <div key={i} style={{
              position: "relative",
              width: "200px",
              flexShrink: 0,
              aspectRatio: "4/3",
              borderRadius: "11px",
              overflow: "hidden",
              background: "linear-gradient(#f5f8ff -35%, #f9fbff 65%)",
              boxShadow: "rgba(234,238,248,0.35) 0px 4px 4px 1px",
            }}>
              <img
                src={t.src}
                alt={t.name}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
              <div style={{
                position: "absolute", bottom: 0, left: 0, right: 0,
                padding: "8px 10px 8px",
                background: "linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 100%)",
                display: "flex", justifyContent: "space-between", alignItems: "flex-end",
              }}>
                <span style={{ color: "white", fontSize: "12px", fontWeight: 500 }}>{t.name}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="2">
                  <path d="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
                </svg>
              </div>
            </div>
          ))}
        </div>
      </div>

    </section>
  );
}
