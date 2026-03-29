"use client";

import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const tiers = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Perfect for trying things out",
    features: [
      "1 website",
      "AI generation (3 prompts/day)",
      "Webild subdomain",
      "Basic templates",
      "Community support",
    ],
    cta: "Get Started",
    href: "/signup",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$19",
    period: "/month",
    description: "For creators and small businesses",
    features: [
      "10 websites",
      "Unlimited AI generation",
      "Custom domain",
      "All templates",
      "Analytics dashboard",
      "Priority support",
      "SEO optimization",
      "Remove Webild branding",
    ],
    cta: "Start Pro Trial",
    href: "/signup",
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "$49",
    period: "/month",
    description: "For agencies and teams",
    features: [
      "Unlimited websites",
      "Unlimited AI generation",
      "Custom domain",
      "All templates",
      "Advanced analytics",
      "Dedicated support",
      "White-label branding",
      "Team collaboration",
      "API access",
      "Custom integrations",
    ],
    cta: "Contact Sales",
    href: "/signup",
    highlighted: false,
  },
];

export default function PricingPage() {
  return (
    <>
      <Navbar />
      <main
        style={{
          minHeight: "100vh",
          background: "#f5f8ff",
          paddingTop: "120px",
          paddingBottom: "96px",
        }}
      >
        <div style={{ maxWidth: "1152px", margin: "0 auto", padding: "0 24px" }}>
          {/* Header */}
          <div style={{ textAlign: "center", marginBottom: "64px" }}>
            <p
              style={{
                fontSize: "16px",
                color: "#3080ff",
                margin: "0 0 8px",
                fontWeight: 400,
              }}
            >
              Pricing
            </p>
            <h1
              style={{
                fontSize: "clamp(1.776rem, 3vw, 3rem)",
                fontWeight: 500,
                color: "#171717",
                margin: "0 0 16px",
                lineHeight: 1.1,
              }}
            >
              Simple, Transparent Pricing
            </h1>
            <p style={{ fontSize: "16px", color: "#6b7280", margin: 0, maxWidth: "480px", marginLeft: "auto", marginRight: "auto" }}>
              Start free and scale as you grow. No hidden fees.
            </p>
          </div>

          {/* Tier cards */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "24px",
              maxWidth: "960px",
              margin: "0 auto",
            }}
          >
            {tiers.map((tier) => (
              <div
                key={tier.name}
                style={{
                  background: tier.highlighted
                    ? "linear-gradient(135deg, #4d96ff, #3080ff)"
                    : "linear-gradient(#f5f8ff -35%, #f9fbff 65%)",
                  boxShadow: tier.highlighted
                    ? "0 8px 32px rgba(48,128,255,0.25)"
                    : "rgba(234,238,248,0.35) 0px 4px 4px 1px",
                  borderRadius: "16px",
                  padding: "36px 28px",
                  display: "flex",
                  flexDirection: "column",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                {tier.highlighted && (
                  <div
                    style={{
                      position: "absolute",
                      top: "14px",
                      right: "14px",
                      background: "rgba(255,255,255,0.2)",
                      borderRadius: "9999px",
                      padding: "4px 12px",
                      fontSize: "12px",
                      fontWeight: 500,
                      color: "white",
                    }}
                  >
                    Most Popular
                  </div>
                )}

                <h3
                  style={{
                    fontSize: "18px",
                    fontWeight: 600,
                    color: tier.highlighted ? "white" : "#171717",
                    margin: "0 0 4px",
                  }}
                >
                  {tier.name}
                </h3>
                <p
                  style={{
                    fontSize: "13px",
                    color: tier.highlighted ? "rgba(255,255,255,0.8)" : "#6b7280",
                    margin: "0 0 20px",
                  }}
                >
                  {tier.description}
                </p>

                <div style={{ display: "flex", alignItems: "baseline", gap: "4px", marginBottom: "24px" }}>
                  <span
                    style={{
                      fontSize: "40px",
                      fontWeight: 700,
                      color: tier.highlighted ? "white" : "#171717",
                      lineHeight: 1,
                    }}
                  >
                    {tier.price}
                  </span>
                  <span
                    style={{
                      fontSize: "14px",
                      color: tier.highlighted ? "rgba(255,255,255,0.7)" : "#6b7280",
                    }}
                  >
                    {tier.period}
                  </span>
                </div>

                <ul style={{ listStyle: "none", padding: 0, margin: "0 0 28px", display: "flex", flexDirection: "column", gap: "12px", flex: 1 }}>
                  {tier.features.map((feature) => (
                    <li
                      key={feature}
                      style={{
                        fontSize: "14px",
                        color: tier.highlighted ? "rgba(255,255,255,0.9)" : "#444",
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                      }}
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke={tier.highlighted ? "rgba(255,255,255,0.8)" : "#3080ff"}
                        strokeWidth="2.5"
                      >
                        <path d="M20 6L9 17l-5-5" />
                      </svg>
                      {feature}
                    </li>
                  ))}
                </ul>

                <Link
                  href={tier.href}
                  style={{
                    display: "block",
                    textAlign: "center",
                    padding: "10px 24px",
                    borderRadius: "10px",
                    fontSize: "14px",
                    fontWeight: 500,
                    textDecoration: "none",
                    transition: "opacity 0.2s",
                    background: tier.highlighted
                      ? "white"
                      : "linear-gradient(135deg, #4d96ff, #3080ff)",
                    color: tier.highlighted ? "#3080ff" : "white",
                  }}
                >
                  {tier.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
