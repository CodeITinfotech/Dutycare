import { useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  Dimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Stethoscope, Calendar, Shield } from "lucide-react-native";
import { StatusBar } from "expo-status-bar";
import AsyncStorage from "@react-native-async-storage/async-storage";

const { width, height } = Dimensions.get("window");

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Animations
  const logoScale = useRef(new Animated.Value(0.6)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textY = useRef(new Animated.Value(30)).current;
  const pillsOpacity = useRef(new Animated.Value(0)).current;
  const pillsY = useRef(new Animated.Value(20)).current;
  const btnOpacity = useRef(new Animated.Value(0)).current;
  const btnY = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          useNativeDriver: true,
          tension: 60,
          friction: 8,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 450,
          useNativeDriver: true,
        }),
        Animated.timing(textY, {
          toValue: 0,
          duration: 450,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(pillsOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(pillsY, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(btnOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(btnY, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, []);

  const markSeenAndNavigate = async (mode) => {
    await AsyncStorage.setItem("hasSeenWelcome", "true");
    if (mode === "signup") {
      router.replace("/auth/signup");
    } else {
      router.replace("/auth/signin");
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="light" />

      <LinearGradient
        colors={["#0F172A", "#1E3A8A", "#2563EB"]}
        locations={[0, 0.5, 1]}
        start={{ x: 0.15, y: 0 }}
        end={{ x: 0.85, y: 1 }}
        style={{ flex: 1 }}
      >
        {/* Decorative circles */}
        <View
          style={{
            position: "absolute",
            top: -80,
            right: -80,
            width: 260,
            height: 260,
            borderRadius: 130,
            backgroundColor: "rgba(255,255,255,0.04)",
          }}
        />
        <View
          style={{
            position: "absolute",
            top: 60,
            right: -40,
            width: 160,
            height: 160,
            borderRadius: 80,
            backgroundColor: "rgba(255,255,255,0.03)",
          }}
        />
        <View
          style={{
            position: "absolute",
            bottom: 120,
            left: -60,
            width: 200,
            height: 200,
            borderRadius: 100,
            backgroundColor: "rgba(255,255,255,0.04)",
          }}
        />

        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 32,
            paddingTop: insets.top,
          }}
        >
          {/* Logo */}
          <Animated.View
            style={{
              opacity: logoOpacity,
              transform: [{ scale: logoScale }],
              alignItems: "center",
              marginBottom: 36,
            }}
          >
            <View
              style={{
                width: 110,
                height: 110,
                borderRadius: 32,
                backgroundColor: "rgba(255,255,255,0.15)",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 0,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 12 },
                shadowOpacity: 0.3,
                shadowRadius: 20,
                borderWidth: 1.5,
                borderColor: "rgba(255,255,255,0.2)",
              }}
            >
              <View
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 24,
                  backgroundColor: "#FFFFFF",
                  alignItems: "center",
                  justifyContent: "center",
                  shadowColor: "#2563EB",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.4,
                  shadowRadius: 12,
                }}
              >
                <Stethoscope size={40} color="#2563EB" strokeWidth={2} />
              </View>
            </View>
          </Animated.View>

          {/* App name & tagline */}
          <Animated.View
            style={{
              opacity: textOpacity,
              transform: [{ translateY: textY }],
              alignItems: "center",
              marginBottom: 48,
            }}
          >
            <Text
              style={{
                fontSize: 42,
                fontWeight: "900",
                color: "#FFFFFF",
                letterSpacing: -1.5,
                textAlign: "center",
              }}
            >
              DutyCare
            </Text>
            <Text
              style={{
                fontSize: 16,
                color: "rgba(255,255,255,0.7)",
                fontWeight: "500",
                marginTop: 8,
                textAlign: "center",
                lineHeight: 24,
              }}
            >
              Smart Hospital Duty{"\n"}Management System
            </Text>
          </Animated.View>

          {/* Feature pills */}
          <Animated.View
            style={{
              opacity: pillsOpacity,
              transform: [{ translateY: pillsY }],
              flexDirection: "row",
              gap: 10,
              marginBottom: 64,
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            {[
              { icon: Calendar, label: "Duty Scheduling" },
              { icon: Shield, label: "Leave Management" },
              { icon: Stethoscope, label: "Handovers" },
            ].map((item) => (
              <View
                key={item.label}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                  backgroundColor: "rgba(255,255,255,0.12)",
                  borderRadius: 20,
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                  borderWidth: 1,
                  borderColor: "rgba(255,255,255,0.15)",
                }}
              >
                <item.icon
                  size={13}
                  color="rgba(255,255,255,0.85)"
                  strokeWidth={2.5}
                />
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "600",
                    color: "rgba(255,255,255,0.85)",
                  }}
                >
                  {item.label}
                </Text>
              </View>
            ))}
          </Animated.View>

          {/* Buttons */}
          <Animated.View
            style={{
              opacity: btnOpacity,
              transform: [{ translateY: btnY }],
              width: "100%",
              gap: 14,
              paddingBottom: insets.bottom + 24,
            }}
          >
            <TouchableOpacity
              onPress={() => markSeenAndNavigate("signup")}
              activeOpacity={0.85}
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: 18,
                paddingVertical: 18,
                alignItems: "center",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.2,
                shadowRadius: 16,
              }}
            >
              <Text
                style={{
                  fontSize: 17,
                  fontWeight: "800",
                  color: "#1E3A8A",
                  letterSpacing: -0.3,
                }}
              >
                Get Started
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => markSeenAndNavigate("signin")}
              activeOpacity={0.7}
              style={{ paddingVertical: 14, alignItems: "center" }}
            >
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: "600",
                  color: "rgba(255,255,255,0.75)",
                }}
              >
                I already have an account
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </LinearGradient>
    </View>
  );
}
