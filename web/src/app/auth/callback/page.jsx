"use client";
import { useEffect, useState } from "react";

// Single reliable bridge between web auth and the mobile app.
// All sign-in, sign-up, and Google auth flows redirect here.
//
// Logic:
//   1. Fetch JWT (user is already authenticated at this point)
//   2. Fetch doctor profile to determine role + whether onboarding is needed
//
//   In React Native WebView:
//     - New user (no doctor profile) → navigate to /onboarding inside the WebView
//     - Existing user                → postMessage AUTH_SUCCESS → native closes modal
//
//   In web browser:
//     - New user  → redirect to /onboarding
//     - Doctor    → redirect to /
//     - Coordinator → redirect to /coordinator

export default function AuthCallbackPage() {
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    async function handle() {
      try {
        // Step 1: Get the JWT
        const tokenRes = await fetch("/api/auth/token", {
          credentials: "include",
        });
        if (!tokenRes.ok) throw new Error("Token fetch failed");
        const tokenData = await tokenRes.json();
        if (!tokenData.jwt) throw new Error("No JWT");

        const email = tokenData.user?.email;

        // Step 2: Check doctor profile
        let doctor = null;
        if (email) {
          const docRes = await fetch(
            `/api/doctors?email=${encodeURIComponent(email)}`,
            { credentials: "include" },
          );
          if (docRes.ok) doctor = await docRes.json();
        }

        const isNativeWebView =
          typeof window !== "undefined" && !!window.ReactNativeWebView;

        // ── React Native WebView ─────────────────────────────────────────
        if (isNativeWebView) {
          // Always post AUTH_SUCCESS — native app decides if onboarding is needed
          setStatus("success");
          window.ReactNativeWebView.postMessage(
            JSON.stringify({
              type: "AUTH_SUCCESS",
              jwt: tokenData.jwt,
              user: tokenData.user,
              needsOnboarding: !doctor || !doctor.id,
            }),
          );
          return;
        }

        // ── Web browser ──────────────────────────────────────────────────
        if (!doctor || !doctor.id) {
          window.location.href = "/onboarding";
        } else {
          window.location.href = "/";
        }
      } catch (err) {
        console.error("[AuthCallback] Error:", err);
        setStatus("error");
        setTimeout(() => {
          window.location.href = "/";
        }, 2000);
      }
    }

    handle();
  }, []);

  if (status === "error") {
    return (
      <div style={styles.container}>
        <p style={{ fontSize: 16, fontWeight: 600, color: "#DC2626" }}>
          Something went wrong
        </p>
        <p style={{ fontSize: 13, color: "#9CA3AF", marginTop: 4 }}>
          Redirecting…
        </p>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div style={styles.container}>
        <div style={styles.checkCircle}>
          <svg
            width="32"
            height="32"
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
          style={{ fontSize: 17, fontWeight: 700, color: "#111827", margin: 0 }}
        >
          All set!
        </p>
        <p style={{ fontSize: 13, color: "#9CA3AF", marginTop: 6 }}>
          Opening DutyCare…
        </p>
      </div>
    );
  }

  // Loading
  return (
    <div style={styles.container}>
      <div style={styles.spinner} />
      <p
        style={{
          fontSize: 14,
          color: "#6B7280",
          fontWeight: 500,
          marginTop: 16,
        }}
      >
        Signing you in…
      </p>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#F8FAFC",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Inter', sans-serif",
  },
  checkCircle: {
    width: 64,
    height: 64,
    borderRadius: "50%",
    backgroundColor: "#D1FAE5",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  spinner: {
    width: 40,
    height: 40,
    border: "3px solid #DBEAFE",
    borderTopColor: "#2563EB",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
};
