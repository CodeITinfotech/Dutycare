import { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useAuthStore } from "@/utils/auth/store";
import { ChevronLeft, Eye, EyeOff, Stethoscope } from "lucide-react-native";
import KeyboardAvoidingAnimatedView from "@/components/KeyboardAvoidingAnimatedView";

const BASE =
  process.env.EXPO_PUBLIC_BASE_URL ||
  process.env.EXPO_PUBLIC_PROXY_BASE_URL ||
  "";

export default function SignUpScreen() {
  const insets = useSafeAreaInsets();
  const { setAuth } = useAuthStore();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const paddingAnimation = useRef(
    new Animated.Value(insets.bottom + 24),
  ).current;

  const animateTo = (value) => {
    Animated.timing(paddingAnimation, {
      toValue: value,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const handleSignUp = async () => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName || !trimmedEmail || !password) {
      setError("Please fill in all fields.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${BASE}/api/auth/native`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "signup",
          name: trimmedName,
          email: trimmedEmail,
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Sign-up failed. Please try again.");
        return;
      }

      // Persist auth then go to onboarding
      setAuth({ sessionToken: data.sessionToken, user: data.user });
      router.replace("/auth/onboarding");
    } catch (e) {
      console.error("[SignUp]", e);
      setError("Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 15,
    color: "#0F172A",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
  };

  const labelStyle = {
    fontSize: 12,
    fontWeight: "700",
    color: "#475569",
    marginBottom: 8,
    letterSpacing: 0.3,
  };

  return (
    <KeyboardAvoidingAnimatedView style={{ flex: 1 }} behavior="padding">
      <View style={{ flex: 1, backgroundColor: "#F8FAFC" }}>
        <StatusBar style="dark" />

        {/* Back button */}
        <View
          style={{
            paddingTop: insets.top + 12,
            paddingHorizontal: 20,
            paddingBottom: 8,
          }}
        >
          <TouchableOpacity
            onPress={() => router.back()}
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              backgroundColor: "#FFFFFF",
              alignItems: "center",
              justifyContent: "center",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.07,
              shadowRadius: 4,
              elevation: 2,
            }}
          >
            <ChevronLeft size={20} color="#374151" strokeWidth={2.5} />
          </TouchableOpacity>
        </View>

        <Animated.ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo + Title */}
          <View
            style={{ alignItems: "center", marginTop: 16, marginBottom: 32 }}
          >
            <View
              style={{
                width: 72,
                height: 72,
                borderRadius: 22,
                backgroundColor: "#EFF6FF",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 16,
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
                fontSize: 30,
                fontWeight: "900",
                color: "#0F172A",
                letterSpacing: -0.8,
              }}
            >
              Create account
            </Text>
            <Text
              style={{
                fontSize: 15,
                color: "#64748B",
                marginTop: 6,
                fontWeight: "500",
              }}
            >
              Join DutyCare today
            </Text>
          </View>

          {/* Error banner */}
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
              <Text
                style={{ fontSize: 13, color: "#DC2626", fontWeight: "600" }}
              >
                {error}
              </Text>
            </View>
          ) : null}

          {/* Full Name */}
          <View style={{ marginBottom: 16 }}>
            <Text style={labelStyle}>FULL NAME</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Dr. Jane Smith"
              placeholderTextColor="#94A3B8"
              autoCapitalize="words"
              autoCorrect={false}
              returnKeyType="next"
              onFocus={() => Platform.OS !== "web" && animateTo(24)}
              onBlur={() =>
                Platform.OS !== "web" && animateTo(insets.bottom + 24)
              }
              style={inputStyle}
            />
          </View>

          {/* Email */}
          <View style={{ marginBottom: 16 }}>
            <Text style={labelStyle}>EMAIL</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              placeholder="you@hospital.com"
              placeholderTextColor="#94A3B8"
              returnKeyType="next"
              onFocus={() => Platform.OS !== "web" && animateTo(24)}
              onBlur={() =>
                Platform.OS !== "web" && animateTo(insets.bottom + 24)
              }
              style={inputStyle}
            />
          </View>

          {/* Password */}
          <View style={{ marginBottom: 16 }}>
            <Text style={labelStyle}>PASSWORD</Text>
            <View style={{ position: "relative" }}>
              <TextInput
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                placeholder="Min. 6 characters"
                placeholderTextColor="#94A3B8"
                returnKeyType="next"
                onFocus={() => Platform.OS !== "web" && animateTo(24)}
                onBlur={() =>
                  Platform.OS !== "web" && animateTo(insets.bottom + 24)
                }
                style={[inputStyle, { paddingRight: 52 }]}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={{ position: "absolute", right: 16, top: 16 }}
              >
                {showPassword ? (
                  <EyeOff size={20} color="#94A3B8" />
                ) : (
                  <Eye size={20} color="#94A3B8" />
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* Confirm Password */}
          <View style={{ marginBottom: 8 }}>
            <Text style={labelStyle}>CONFIRM PASSWORD</Text>
            <View style={{ position: "relative" }}>
              <TextInput
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirm}
                placeholder="Repeat your password"
                placeholderTextColor="#94A3B8"
                returnKeyType="done"
                onSubmitEditing={handleSignUp}
                onFocus={() => Platform.OS !== "web" && animateTo(24)}
                onBlur={() =>
                  Platform.OS !== "web" && animateTo(insets.bottom + 24)
                }
                style={[inputStyle, { paddingRight: 52 }]}
              />
              <TouchableOpacity
                onPress={() => setShowConfirm(!showConfirm)}
                style={{ position: "absolute", right: 16, top: 16 }}
              >
                {showConfirm ? (
                  <EyeOff size={20} color="#94A3B8" />
                ) : (
                  <Eye size={20} color="#94A3B8" />
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* Create account button */}
          <TouchableOpacity
            onPress={handleSignUp}
            disabled={loading}
            style={{
              backgroundColor: "#2563EB",
              borderRadius: 16,
              paddingVertical: 18,
              alignItems: "center",
              marginTop: 24,
              opacity: loading ? 0.75 : 1,
              shadowColor: "#2563EB",
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.3,
              shadowRadius: 12,
              elevation: 4,
            }}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "800",
                  color: "#FFFFFF",
                  letterSpacing: -0.2,
                }}
              >
                Create Account
              </Text>
            )}
          </TouchableOpacity>

          {/* Link to sign in */}
          <TouchableOpacity
            onPress={() => router.replace("/auth/signin")}
            style={{ alignItems: "center", paddingVertical: 20 }}
          >
            <Text style={{ fontSize: 14, color: "#64748B" }}>
              Already have an account?{" "}
              <Text style={{ color: "#2563EB", fontWeight: "700" }}>
                Sign in
              </Text>
            </Text>
          </TouchableOpacity>
        </Animated.ScrollView>
      </View>
    </KeyboardAvoidingAnimatedView>
  );
}
