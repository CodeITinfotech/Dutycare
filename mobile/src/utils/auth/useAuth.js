import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useCallback } from "react";
import { useAuthStore, authKey, secureStoreOptions } from "./store";

/**
 * This hook provides authentication functionality.
 * sign-in and sign-up now navigate to native screens instead of opening a WebView modal.
 */
export const useAuth = () => {
  const { isReady, auth, setAuth } = useAuthStore();

  const initiate = useCallback(() => {
    Promise.race([
      SecureStore.getItemAsync(authKey, secureStoreOptions),
      new Promise((resolve) => setTimeout(() => resolve(null), 3000)),
    ])
      .then((stored) => {
        useAuthStore.setState({
          auth: stored ? JSON.parse(stored) : null,
          isReady: true,
        });
      })
      .catch(() => {
        useAuthStore.setState({ auth: null, isReady: true });
      });
  }, []);

  const signIn = useCallback(() => {
    router.push("/auth/signin");
  }, []);

  const signUp = useCallback(() => {
    router.push("/auth/signup");
  }, []);

  const signOut = useCallback(() => {
    setAuth(null);
    // Navigate to sign-in after clearing auth
    router.replace("/auth/signin");
  }, [setAuth]);

  return {
    isReady,
    isAuthenticated: isReady ? !!auth : null,
    signIn,
    signOut,
    signUp,
    auth,
    setAuth,
    initiate,
  };
};

/**
 * This hook will automatically navigate to sign-in if the user is not authenticated.
 */
export const useRequireAuth = () => {
  const { isAuthenticated, isReady } = useAuth();

  if (isReady && !isAuthenticated) {
    router.replace("/auth/signin");
  }
};

export default useAuth;
