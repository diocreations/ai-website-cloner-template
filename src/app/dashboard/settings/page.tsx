"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth";

export default function SettingsPage() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [saved, setSaved] = useState(false);

  function handleSave() {
    /* In production this would call updateProfile API */
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  const plan = user?.plan ?? "Free";

  return (
    <div style={{ maxWidth: "640px" }}>
      <h1 style={{ fontSize: "24px", fontWeight: 600, color: "#171717", margin: "0 0 4px" }}>
        Settings
      </h1>
      <p style={{ fontSize: "14px", color: "#6b7280", margin: "0 0 32px" }}>
        Manage your account preferences
      </p>

      {/* Profile section */}
      <div
        style={{
          background: "linear-gradient(#f5f8ff -35%, #f9fbff 65%)",
          boxShadow: "rgba(234,238,248,0.35) 0px 4px 4px 1px",
          borderRadius: "13px",
          padding: "28px",
          marginBottom: "20px",
        }}
      >
        <h2 style={{ fontSize: "16px", fontWeight: 600, color: "#171717", margin: "0 0 20px" }}>
          Profile
        </h2>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div>
            <label
              htmlFor="settings-name"
              style={{ display: "block", fontSize: "13px", fontWeight: 500, color: "#171717", marginBottom: "6px" }}
            >
              Full name
            </label>
            <input
              id="settings-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{
                width: "100%",
                height: "42px",
                borderRadius: "10px",
                border: "1px solid rgba(0,0,0,0.1)",
                padding: "0 14px",
                fontSize: "14px",
                outline: "none",
                background: "white",
              }}
            />
          </div>

          <div>
            <label
              htmlFor="settings-email"
              style={{ display: "block", fontSize: "13px", fontWeight: 500, color: "#171717", marginBottom: "6px" }}
            >
              Email
            </label>
            <input
              id="settings-email"
              type="email"
              value={user?.email ?? ""}
              disabled
              style={{
                width: "100%",
                height: "42px",
                borderRadius: "10px",
                border: "1px solid rgba(0,0,0,0.06)",
                padding: "0 14px",
                fontSize: "14px",
                outline: "none",
                background: "rgba(0,0,0,0.02)",
                color: "#6b7280",
              }}
            />
            <span style={{ fontSize: "12px", color: "#aaa", marginTop: "4px", display: "block" }}>
              Email cannot be changed
            </span>
          </div>

          <div style={{ display: "flex", gap: "10px", marginTop: "4px" }}>
            <button
              onClick={handleSave}
              style={{
                background: "linear-gradient(135deg, #4d96ff, #3080ff)",
                color: "white",
                border: "none",
                borderRadius: "10px",
                padding: "10px 20px",
                fontSize: "14px",
                fontWeight: 500,
                cursor: "pointer",
                transition: "opacity 0.2s",
              }}
            >
              Save Changes
            </button>
            {saved && (
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "13px",
                  color: "#22c55e",
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
                Saved
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Plan section */}
      <div
        style={{
          background: "linear-gradient(#f5f8ff -35%, #f9fbff 65%)",
          boxShadow: "rgba(234,238,248,0.35) 0px 4px 4px 1px",
          borderRadius: "13px",
          padding: "28px",
        }}
      >
        <h2 style={{ fontSize: "16px", fontWeight: 600, color: "#171717", margin: "0 0 20px" }}>
          Subscription
        </h2>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "16px 20px",
            borderRadius: "10px",
            background:
              plan === "Free"
                ? "rgba(0,0,0,0.02)"
                : "linear-gradient(135deg, rgba(77,150,255,0.08), rgba(48,128,255,0.08))",
            border: `1px solid ${plan === "Free" ? "rgba(0,0,0,0.06)" : "rgba(48,128,255,0.2)"}`,
          }}
        >
          <div>
            <div style={{ fontSize: "15px", fontWeight: 500, color: "#171717" }}>
              {plan} Plan
            </div>
            <div style={{ fontSize: "13px", color: "#6b7280", marginTop: "2px" }}>
              {plan === "Free"
                ? "Limited to 1 website and 3 AI prompts/day"
                : plan === "Pro"
                  ? "10 websites, unlimited AI, custom domain"
                  : "Unlimited everything, white-label, API"}
            </div>
          </div>
          {plan === "Free" && (
            <a
              href="/pricing"
              style={{
                background: "linear-gradient(135deg, #4d96ff, #3080ff)",
                color: "white",
                borderRadius: "8px",
                padding: "8px 16px",
                fontSize: "13px",
                fontWeight: 500,
                textDecoration: "none",
                whiteSpace: "nowrap",
              }}
            >
              Upgrade
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
