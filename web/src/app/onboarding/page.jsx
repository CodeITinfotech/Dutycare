"use client";
import { useState, useEffect } from "react";
import useUser from "@/utils/useUser";

function OnboardingPage() {
  const { data: user, loading: userLoading } = useUser();
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!userLoading && !user) {
      window.location.href = "/account/signin";
    }
  }, [user, userLoading]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      // Step 1: Save doctor record — always as "doctor" role
      const res = await fetch("/api/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: user?.name || "",
          email: user?.email || "",
          role: "doctor",
          specialization: "",
        }),
      });
      if (!res.ok) throw new Error("Failed to save profile");

      // Step 2: Get JWT
      const tokenRes = await fetch("/api/auth/token", {
        credentials: "include",
      });
      if (!tokenRes.ok) throw new Error("Failed to get auth token");
      const tokenData = await tokenRes.json();
      if (!tokenData.jwt) throw new Error("No JWT in response");

      // Step 3a: Native WebView
      if (typeof window !== "undefined" && window.ReactNativeWebView) {
        setDone(true);
        window.ReactNativeWebView.postMessage(
          JSON.stringify({
            type: "AUTH_SUCCESS",
            jwt: tokenData.jwt,
            user: tokenData.user,
          }),
        );
        return;
      }

      // Step 3b: Web browser fallback
      const params = new URLSearchParams(window.location.search);
      const cbUrl = params.get("callbackUrl") || "/auth/callback";
      window.location.href = cbUrl;
    } catch (err) {
      console.error("Onboarding error:", err);
      setError("Something went wrong. Please try again.");
      setSaving(false);
    }
  };

  if (userLoading) return null;

  // Full-screen success state — prevents any web dashboard from showing
  // while React Native closes the modal
  if (done) {
    return (
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: "#F8FAFC",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "-apple-system, BlinkMacSystemFont, 'Inter', sans-serif",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: "50%",
              backgroundColor: "#D1FAE5",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px",
            }}
          >
            <svg
              width="36"
              height="36"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#16A34A"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <p
            style={{
              fontSize: 18,
              fontWeight: 700,
              color: "#111827",
              margin: 0,
            }}
          >
            All set!
          </p>
          <p style={{ fontSize: 13, color: "#9CA3AF", marginTop: 6 }}>
            Opening DutyCare…
          </p>
        </div>
      </div>
    );
  }

  const initials = (user?.name || "D")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#F8FAFC",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px 16px",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Inter', sans-serif",
      }}
    >
      <div style={{ width: "100%", maxWidth: 400 }}>
        {/* Logo + App name */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            marginBottom: 36,
          }}
        >
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 22,
              backgroundColor: "#EFF6FF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 14,
              boxShadow: "0 4px 16px rgba(37,99,235,0.15)",
            }}
          >
            <svg
              width="38"
              height="38"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#2563EB"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M11 2a2 2 0 0 0-2 2v5H4a2 2 0 0 0-2 2v2c0 1.1.9 2 2 2h5v5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-5h5a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-5V4a2 2 0 0 0-2-2h-2z" />
            </svg>
          </div>
          <h1
            style={{
              fontSize: 28,
              fontWeight: 800,
              color: "#0F172A",
              letterSpacing: "-0.5px",
              margin: 0,
            }}
          >
            DutyCare
          </h1>
          <p
            style={{
              fontSize: 14,
              color: "#64748B",
              marginTop: 6,
              fontWeight: 500,
            }}
          >
            Hospital Duty Management
          </p>
        </div>

        {/* Card */}
        <div
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 20,
            padding: "32px 28px",
            boxShadow: "0 2px 24px rgba(0,0,0,0.06)",
            border: "1px solid #F1F5F9",
          }}
        >
          {/* Welcome user avatar row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              marginBottom: 24,
              padding: "14px 16px",
              backgroundColor: "#F0F9FF",
              borderRadius: 14,
              border: "1px solid #DBEAFE",
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                backgroundColor: "#2563EB",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <span style={{ fontSize: 16, fontWeight: 800, color: "#FFFFFF" }}>
                {initials}
              </span>
            </div>
            <div>
              <p
                style={{
                  margin: 0,
                  fontSize: 14,
                  fontWeight: 700,
                  color: "#0F172A",
                }}
              >
                {user?.name || "Welcome"}
              </p>
              <p
                style={{
                  margin: 0,
                  fontSize: 12,
                  color: "#64748B",
                  marginTop: 2,
                }}
              >
                {user?.email}
              </p>
            </div>
          </div>

          <h2
            style={{
              fontSize: 20,
              fontWeight: 700,
              color: "#0F172A",
              margin: "0 0 4px 0",
            }}
          >
            Complete your profile
          </h2>
          <p style={{ fontSize: 13, color: "#94A3B8", margin: "0 0 24px 0" }}>
            Tell us your role in the hospital
          </p>

          <form onSubmit={handleSubmit} noValidate>
            {/* Role is now always "doctor" — no selector needed */}
            <div
              style={{
                backgroundColor: "#EFF6FF",
                borderRadius: 14,
                border: "2px solid #2563EB",
                padding: "16px",
                marginBottom: 20,
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              <span style={{ fontSize: 24 }}>🩺</span>
              <div>
                <div
                  style={{ fontSize: 15, fontWeight: 700, color: "#2563EB" }}
                >
                  Doctor
                </div>
                <div
                  style={{ fontSize: 12, color: "#3B82F6", fontWeight: 500 }}
                >
                  Manage duties, leaves, handovers, and team schedule
                </div>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div
                style={{
                  backgroundColor: "#FEF2F2",
                  border: "1px solid #FECACA",
                  borderRadius: 10,
                  padding: "10px 14px",
                  fontSize: 13,
                  color: "#DC2626",
                  fontWeight: 500,
                  marginBottom: 14,
                }}
              >
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={saving}
              style={{
                width: "100%",
                padding: "15px",
                borderRadius: 14,
                backgroundColor: "#2563EB",
                color: "#FFFFFF",
                fontSize: 15,
                fontWeight: 700,
                border: "none",
                cursor: saving ? "not-allowed" : "pointer",
                opacity: saving ? 0.7 : 1,
                letterSpacing: "-0.2px",
              }}
            >
              {saving ? "Setting up…" : "Start Using DutyCare →"}
            </button>
          </form>
        </div>

        <p
          style={{
            textAlign: "center",
            fontSize: 11,
            color: "#CBD5E1",
            marginTop: 20,
          }}
        >
          DutyCare · Hospital Duty Management
        </p>
      </div>
    </div>
  );
}

export default OnboardingPage;
