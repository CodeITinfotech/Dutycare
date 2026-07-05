import { Redirect } from "expo-router";
import { useAuth } from "@/utils/auth/useAuth";
import { useEffect, useState } from "react";
import { View, ActivityIndicator } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function Index() {
  const { isReady, isAuthenticated } = useAuth();
  const [checkingWelcome, setCheckingWelcome] = useState(true);
  const [hasSeenWelcome, setHasSeenWelcome] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem("hasSeenWelcome")
      .then((val) => {
        setHasSeenWelcome(!!val);
        setCheckingWelcome(false);
      })
      .catch(() => {
        setCheckingWelcome(false);
      });
  }, []);

  if (!isReady || checkingWelcome) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#F8FAFC",
        }}
      >
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  // First time — show welcome screen
  if (!hasSeenWelcome) {
    return <Redirect href="/welcome" />;
  }

  // Authenticated — go to app
  if (isAuthenticated) {
    return <Redirect href="/(tabs)" />;
  }

  // Returning user not authenticated — show native sign-in
  return <Redirect href="/auth/signin" />;
}
