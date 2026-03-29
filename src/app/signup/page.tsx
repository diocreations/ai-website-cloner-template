"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";

export default function SignupPage() {
  const { signup } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signup(name, email, password);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Signup failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f5f8ff",
        padding: "24px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          background: "linear-gradient(#f5f8ff -35%, #f9fbff 65%)",
          boxShadow: "rgba(234,238,248,0.35) 0px 4px 4px 1px",
          borderRadius: "13px",
          padding: "40px 32px",
        }}
      >
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <Link href="/">
            <img src="/brand/logo.svg" alt="Webild" width={80} height={25} />
          </Link>
        </div>

        <h1
          style={{
            fontSize: "24px",
            fontWeight: 600,
            color: "#171717",
            textAlign: "center",
            margin: "0 0 8px",
          }}
        >
          Create your account
        </h1>
        <p
          style={{
            fontSize: "14px",
            color: "#6b7280",
            textAlign: "center",
            margin: "0 0 32px",
          }}
        >
          Start building websites with AI
        </p>

        {error && (
          <div
            style={{
              background: "rgba(251,44,54,0.08)",
              color: "#fb2c36",
              borderRadius: "8px",
              padding: "10px 14px",
              fontSize: "13px",
              marginBottom: "16px",
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div>
            <label
              htmlFor="name"
              style={{ display: "block", fontSize: "13px", fontWeight: 500, color: "#171717", marginBottom: "6px" }}
            >
              Full name
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              style={{
                width: "100%",
                height: "42px",
                borderRadius: "10px",
                border: "1px solid rgba(0,0,0,0.1)",
                padding: "0 14px",
                fontSize: "14px",
                outline: "none",
                background: "white",
                transition: "border-color 0.2s",
              }}
              onFocus={(e) => (e.currentTarget.style.borderColor = "#3080ff")}
              onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(0,0,0,0.1)")}
            />
          </div>

          <div>
            <label
              htmlFor="email"
              style={{ display: "block", fontSize: "13px", fontWeight: 500, color: "#171717", marginBottom: "6px" }}
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              style={{
                width: "100%",
                height: "42px",
                borderRadius: "10px",
                border: "1px solid rgba(0,0,0,0.1)",
                padding: "0 14px",
                fontSize: "14px",
                outline: "none",
                background: "white",
                transition: "border-color 0.2s",
              }}
              onFocus={(e) => (e.currentTarget.style.borderColor = "#3080ff")}
              onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(0,0,0,0.1)")}
            />
          </div>

          <div>
            <label
              htmlFor="password"
              style={{ display: "block", fontSize: "13px", fontWeight: 500, color: "#171717", marginBottom: "6px" }}
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              style={{
                width: "100%",
                height: "42px",
                borderRadius: "10px",
                border: "1px solid rgba(0,0,0,0.1)",
                padding: "0 14px",
                fontSize: "14px",
                outline: "none",
                background: "white",
                transition: "border-color 0.2s",
              }}
              onFocus={(e) => (e.currentTarget.style.borderColor = "#3080ff")}
              onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(0,0,0,0.1)")}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              height: "42px",
              borderRadius: "10px",
              background: "linear-gradient(135deg, #4d96ff, #3080ff)",
              color: "white",
              border: "none",
              fontSize: "14px",
              fontWeight: 500,
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.7 : 1,
              transition: "opacity 0.2s",
              marginTop: "8px",
            }}
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p
          style={{
            textAlign: "center",
            fontSize: "13px",
            color: "#6b7280",
            marginTop: "24px",
          }}
        >
          Already have an account?{" "}
          <Link
            href="/login"
            style={{ color: "#3080ff", textDecoration: "none", fontWeight: 500 }}
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
