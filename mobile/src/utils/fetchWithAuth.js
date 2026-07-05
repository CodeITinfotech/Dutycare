/**
 * fetchWithAuth — wraps fetch() and injects the Bearer session token
 * stored in the auth store so every API call is authenticated.
 */
import { useAuthStore } from "@/utils/auth/store";

export function getAuthHeaders() {
  const { auth } = useAuthStore.getState();
  // Support both jwt (from OAuth/WebView flow) and sessionToken (from native email/password flow)
  const token = auth?.jwt || auth?.sessionToken;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function fetchWithAuth(url, options = {}) {
  const { headers: extraHeaders, ...rest } = options;
  const headers = {
    "Content-Type": "application/json",
    ...getAuthHeaders(),
    ...extraHeaders,
  };
  return fetch(url, { ...rest, headers });
}
