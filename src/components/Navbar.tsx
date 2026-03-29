"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";

const navLinks = [
  { label: "Features", href: "#" },
  { label: "FAQ", href: "#" },
  { label: "Templates", href: "#" },
  { label: "Pricing", href: "/pricing" },
  { label: "Docs", href: "#" },
];

export function Navbar() {
  const { user, loading } = useAuth();

  return (
    <nav
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        pointerEvents: "none",
      }}
    >
      {/* Floating pill container */}
      <div
        style={{
          position: "absolute",
          top: "20px",
          left: "50%",
          transform: "translateX(-50%)",
          width: "min(1152px, calc(100% - 2rem))",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: "56px",
          padding: "0 20px",
          background: "linear-gradient(#f5f8ff -35%, #f9fbff 65%)",
          boxShadow: "rgba(234, 238, 248, 0.35) 0px 4px 4px 1px",
          borderRadius: "13px",
          pointerEvents: "auto",
        }}
      >
        {/* Logo */}
        <a href="/" style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo.svg" alt="Webild" width={67} height={21} />
        </a>

        {/* Nav links -- hidden below md */}
        <div
          className="hidden md:flex"
          style={{
            gap: "32px",
            alignItems: "center",
          }}
        >
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              style={{
                fontSize: "14px",
                color: "#171717",
                fontWeight: 400,
                textDecoration: "none",
                transition: "opacity 0.2s",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.opacity = "0.6";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.opacity = "1";
              }}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* CTA buttons */}
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          {loading ? (
            /* Skeleton while checking auth */
            <div style={{ width: "120px", height: "32px" }} />
          ) : user ? (
            /* Logged-in state */
            <>
              <Link
                href="/dashboard"
                className="hidden md:flex"
                style={{
                  alignItems: "center",
                  gap: "6px",
                  background: "transparent",
                  color: "#171717",
                  border: "1px solid rgba(0,0,0,0.12)",
                  borderRadius: "13px",
                  padding: "6px 20px",
                  fontSize: "14px",
                  textDecoration: "none",
                  transition: "opacity 0.2s",
                }}
              >
                Dashboard
              </Link>
              <Link
                href="/dashboard"
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #4d96ff, #3080ff)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                  fontSize: "13px",
                  fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                {user.name?.charAt(0)?.toUpperCase() ?? "U"}
              </Link>
            </>
          ) : (
            /* Logged-out state */
            <>
              <Link
                href="/login"
                className="hidden md:block"
                style={{
                  background: "transparent",
                  color: "#171717",
                  border: "1px solid rgba(0,0,0,0.12)",
                  borderRadius: "13px",
                  padding: "6px 20px",
                  fontSize: "14px",
                  textDecoration: "none",
                  cursor: "pointer",
                }}
              >
                Log in
              </Link>
              <Link
                href="/signup"
                style={{
                  background: "linear-gradient(135deg, #4d96ff, #3080ff)",
                  color: "white",
                  borderRadius: "13px",
                  padding: "6px 20px",
                  fontSize: "14px",
                  textDecoration: "none",
                  cursor: "pointer",
                }}
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
