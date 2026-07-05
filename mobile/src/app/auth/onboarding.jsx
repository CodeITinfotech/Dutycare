import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useAuthStore } from "@/utils/auth/store";
import { getAuthHeaders } from "@/utils/fetchWithAuth";
import { Stethoscope, CheckCircle2, ChevronRight } from "lucide-react-native";

const BASE =
  process.env.EXPO_PUBLIC_BASE_URL ||
  process.env.EXPO_PUBLIC_PROXY_BASE_URL ||
  "";

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { auth } = useAuthStore();
  const user = auth?.user;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleContinue = async () => {
    if (!user?.email) {
      setError("Session expired. Please sign in again.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${BASE}/api/doctors`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify({
          name: user.name,
          email: user.email,
          role: "doctor",
          specialization: "",
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to save profile");
      }

      router.replace("/(tabs)");
    } catch (e) {
      console.error("[Onboarding]", e);
      setError(e.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const initials = (user?.name || "DR")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <View style={{ flex: 1, backgroundColor: "#F8FAFC" }}>
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 24,
          paddingTop: insets.top + 24,
          paddingBottom: insets.bottom + 32,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Logo */}
        <View style={{ alignItems: "center", marginBottom: 36 }}>
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 22,
              backgroundColor: "#EFF6FF",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 14,
              shadowColor: "#2563EB",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.15,
              shadowRadius: 12,
            }}
          >
            <Stethoscope size={36} color="#2563EB" strokeWidth={2} />
          </View>
          <Text
            style={{
              fontSize: 14,
              fontWeight: "700",
              color: "#64748B",
              letterSpacing: 1,
            }}
          >
            DUTYCARE
          </Text>
        </View>

        {/* Welcome card */}
        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 20,
            padding: 20,
            marginBottom: 28,
            borderWidth: 1,
            borderColor: "#E2E8F0",
            flexDirection: "row",
            alignItems: "center",
            gap: 14,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.05,
            shadowRadius: 8,
            elevation: 2,
          }}
        >
          <View
            style={{
              width: 52,
              height: 52,
              borderRadius: 16,
              backgroundColor: "#1E3A8A",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 18, fontWeight: "900", color: "#FFFFFF" }}>
              {initials}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, fontWeight: "800", color: "#0F172A" }}>
              {user?.name || "Welcome!"}
            </Text>
            <Text style={{ fontSize: 12, color: "#64748B", marginTop: 2 }}>
              {user?.email}
            </Text>
          </View>
          <CheckCircle2 size={20} color="#059669" strokeWidth={2.5} />
        </View>

        {/* Heading */}
        <Text
          style={{
            fontSize: 26,
            fontWeight: "900",
            color: "#0F172A",
            letterSpacing: -0.5,
            marginBottom: 6,
          }}
        >
          Welcome to DutyCare!
        </Text>
        <Text
          style={{
            fontSize: 15,
            color: "#64748B",
            marginBottom: 28,
            fontWeight: "500",
          }}
        >
          Manage your duty schedule, leaves, and handovers all in one place.
        </Text>

        {/* Doctor card */}
        <View
          style={{
            backgroundColor: "#EFF6FF",
            borderRadius: 20,
            borderWidth: 2,
            borderColor: "#2563EB",
            padding: 20,
            marginBottom: 32,
            flexDirection: "row",
            alignItems: "flex-start",
            gap: 16,
          }}
        >
          <View
            style={{
              width: 52,
              height: 52,
              borderRadius: 16,
              backgroundColor: "#2563EB",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <Text style={{ fontSize: 24 }}>🩺</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "800",
                color: "#2563EB",
                marginBottom: 4,
              }}
            >
              Doctor
            </Text>
            <Text
              style={{
                fontSize: 13,
                color: "#1D4ED8",
                lineHeight: 19,
                fontWeight: "500",
              }}
            >
              Manage your duty schedule, request leaves, submit patient
              handovers, approve team leave requests, and generate duty charts.
            </Text>
          </View>
          <CheckCircle2
            size={22}
            color="#2563EB"
            strokeWidth={2.5}
            style={{ flexShrink: 0, marginTop: 2 }}
          />
        </View>

        {/* Error */}
        {error ? (
          <View
            style={{
              backgroundColor: "#FEF2F2",
              borderRadius: 14,
              padding: 14,
              marginBottom: 20,
              borderWidth: 1,
              borderColor: "#FECACA",
            }}
          >
            <Text style={{ fontSize: 13, color: "#DC2626", fontWeight: "600" }}>
              {error}
            </Text>
          </View>
        ) : null}

        {/* Continue button */}
        <TouchableOpacity
          onPress={handleContinue}
          disabled={loading}
          style={{
            backgroundColor: "#2563EB",
            borderRadius: 18,
            paddingVertical: 18,
            alignItems: "center",
            flexDirection: "row",
            justifyContent: "center",
            gap: 10,
            opacity: loading ? 0.75 : 1,
            shadowColor: "#2563EB",
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.3,
            shadowRadius: 14,
            elevation: 4,
          }}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Text
                style={{
                  fontSize: 17,
                  fontWeight: "800",
                  color: "#FFFFFF",
                  letterSpacing: -0.3,
                }}
              >
                Start Using DutyCare
              </Text>
              <ChevronRight size={20} color="#FFFFFF" strokeWidth={2.5} />
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
