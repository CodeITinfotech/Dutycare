import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import { WebView } from "react-native-webview";
import { useAuthStore, useAuthModal } from "./store";

const callbackUrl = "/auth/callback";
const callbackQueryString = `callbackUrl=${encodeURIComponent(callbackUrl)}`;

export const AuthWebView = ({ mode, proxyURL, baseURL }) => {
  const startURI = `${baseURL}/account/${mode}?${callbackQueryString}`;
  const [currentURI, setURI] = useState(startURI);
  const { setAuth, isReady, auth } = useAuthStore();
  const { close } = useAuthModal();
  const isAuthenticated = isReady ? !!auth : null;
  const iframeRef = useRef(null);

  useEffect(() => {
    if (isAuthenticated) return;
    setURI(`${baseURL}/account/${mode}?${callbackQueryString}`);
  }, [mode, baseURL, isAuthenticated]);

  // Web iframe message handler (Expo web preview)
  useEffect(() => {
    if (typeof window === "undefined" || !window.addEventListener) return;
    const handleMessage = (event) => {
      if (event.origin !== process.env.EXPO_PUBLIC_PROXY_BASE_URL) return;
      if (event.data?.type === "AUTH_SUCCESS") {
        handleAuthSuccess({ jwt: event.data.jwt, user: event.data.user });
      }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  const handleAuthSuccess = (data) => {
    if (!data?.jwt) {
      console.error("[AuthWebView] Missing jwt");
      return;
    }
    setAuth({ jwt: data.jwt, user: data.user });
    close();
    if (data.needsOnboarding) {
      router.replace("/auth/onboarding");
    } else {
      router.replace("/(tabs)");
    }
  };

  if (Platform.OS === "web") {
    return (
      <iframe
        ref={iframeRef}
        title="Authentication"
        src={`${proxyURL}/account/${mode}?callbackUrl=/api/auth/expo-web-success`}
        style={{ width: "100%", height: "100%", border: "none" }}
        onError={() => console.error("Failed to load auth iframe")}
      />
    );
  }

  return (
    <WebView
      sharedCookiesEnabled
      source={{ uri: currentURI }}
      headers={{
        "x-createxyz-project-group-id":
          process.env.EXPO_PUBLIC_PROJECT_GROUP_ID,
        host: process.env.EXPO_PUBLIC_HOST,
        "x-forwarded-host": process.env.EXPO_PUBLIC_HOST,
        "x-createxyz-host": process.env.EXPO_PUBLIC_HOST,
      }}
      // /auth/callback sends postMessage AUTH_SUCCESS — just listen for it
      onMessage={(event) => {
        try {
          const data = JSON.parse(event.nativeEvent.data);
          if (data.type === "AUTH_SUCCESS" && data.jwt) {
            handleAuthSuccess(data);
          }
        } catch (e) {
          console.error("[AuthWebView] onMessage parse error:", e);
        }
      }}
      onShouldStartLoadWithRequest={(request) => {
        // Normalise the URL — replace proxy host with base host
        const rawURL = request.url;
        const normURL = proxyURL ? rawURL.replace(proxyURL, baseURL) : rawURL;

        // 1. Always allow the currently-set URI
        if (rawURL === currentURI || normURL === currentURI) return true;

        // 2. Allow ALL NextAuth internal API routes through without touching them.
        //    These form the redirect chain after credentials sign-in / OAuth.
        //    Blocking or rewriting them breaks the auth flow.
        if (
          normURL.includes("/api/auth/") ||
          normURL.includes("/api/doctors") ||
          normURL.includes("/api/auth/token")
        ) {
          return true;
        }

        // 3. /auth/callback — allow it to load; it will postMessage AUTH_SUCCESS
        if (normURL.includes("/auth/callback")) {
          if (normURL !== currentURI) setURI(normURL);
          return true;
        }

        // 4. /onboarding — allow it to load; it posts AUTH_SUCCESS after saving role
        if (normURL.includes("/onboarding")) {
          if (normURL !== currentURI) setURI(normURL);
          return true;
        }

        // 5. Sign-in / sign-up pages — inject callbackUrl so auth redirects here
        if (
          normURL.includes("/account/signin") ||
          normURL.includes("/account/signup")
        ) {
          const already = normURL.includes("callbackUrl=");
          const separator = normURL.includes("?") ? "&" : "?";
          const final = already
            ? normURL
            : `${normURL}${separator}${callbackQueryString}`;
          if (final !== currentURI) setURI(final);
          return false;
        }

        // 6. Everything else (Google OAuth pages, etc.) — allow through as-is
        if (normURL !== currentURI) setURI(normURL);
        return true;
      }}
      style={{ flex: 1 }}
    />
  );
};
