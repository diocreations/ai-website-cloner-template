"use client";
import { useState } from "react";

const tabs = ["Sell", "Book", "Blog", "Contact"] as const;
type Tab = (typeof tabs)[number];

const tabImages: Record<Tab, string> = {
  Sell: "/landing/business/businesscard1.webp",
  Book: "/landing/business/businesscard2.webp",
  Blog: "/landing/business/businesscard3.webp",
  Contact: "/landing/business/businesscard4.webp",
};

export function PowerBusiness() {
  const [activeTab, setActiveTab] = useState<Tab>("Sell");

  return (
    <section style={{ background: "#000812", padding: "80px 0", color: "white" }}>
      <div style={{ maxWidth: "1152px", margin: "0 auto", padding: "0 24px" }}>

        {/* Header row */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            marginBottom: "40px",
          }}
        >
          <div>
            <p style={{ fontSize: "16px", color: "#4d96ff", margin: "0 0 8px" }}>
              Everything you need to grow online.
            </p>
            <h2
              style={{
                fontSize: "clamp(1.776rem, 3vw, 3rem)",
                fontWeight: 500,
                margin: 0,
                color: "white",
              }}
            >
              Power Your Business
            </h2>
          </div>

          {/* Tabs */}
          <div
            style={{
              background: "rgba(255,255,255,0.08)",
              borderRadius: "9999px",
              padding: "4px",
              display: "flex",
              gap: "2px",
            }}
          >
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  background: activeTab === tab ? "white" : "transparent",
                  color: activeTab === tab ? "#171717" : "rgba(255,255,255,0.6)",
                  borderRadius: "9999px",
                  padding: "8px 20px",
                  fontSize: "14px",
                  fontWeight: activeTab === tab ? 500 : 400,
                  border: "none",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                }}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Main image display */}
        <div
          style={{
            position: "relative",
            borderRadius: "16px",
            overflow: "hidden",
            aspectRatio: "16/9",
            maxHeight: "560px",
          }}
        >
          {tabs.map((tab) => (
            <img
              key={tab}
              src={tabImages[tab]}
              alt={tab}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                opacity: activeTab === tab ? 1 : 0,
                transition: "opacity 0.4s ease",
              }}
            />
          ))}
        </div>

        {/* Dot indicators */}
        <div
          style={{
            display: "flex",
            gap: "6px",
            justifyContent: "center",
            marginTop: "20px",
            alignItems: "center",
          }}
        >
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                width: activeTab === tab ? "24px" : "6px",
                height: "6px",
                borderRadius: activeTab === tab ? "3px" : "50%",
                background:
                  activeTab === tab ? "white" : "rgba(255,255,255,0.3)",
                border: "none",
                cursor: "pointer",
                padding: 0,
                transition: "all 0.2s ease",
              }}
            />
          ))}
        </div>

      </div>
    </section>
  );
}
