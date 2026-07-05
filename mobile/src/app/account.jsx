import { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Animated,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useUser } from "@/utils/auth/useUser";
import { useRouter } from "expo-router";
import {
  User,
  Mail,
  Stethoscope,
  ChevronLeft,
  Save,
  Award,
} from "lucide-react-native";
import { StatusBar } from "expo-status-bar";
import KeyboardAvoidingAnimatedView from "@/components/KeyboardAvoidingAnimatedView";
import { Toast } from "@/components/Toast";
import { fetchWithAuth } from "@/utils/fetchWithAuth";

const BASE =
  process.env.EXPO_PUBLIC_BASE_URL ||
  process.env.EXPO_PUBLIC_PROXY_BASE_URL ||
  "";

async function fetchDoctorByEmail(email) {
  const r = await fetchWithAuth(
    `${BASE}/api/doctors?email=${encodeURIComponent(email)}`,
  );
  if (!r.ok) return null;
  return r.json();
}

function InputField({
  icon: Icon,
  label,
  value,
  onChangeText,
  placeholder,
  editable = true,
}) {
  return (
    <View style={{ marginBottom: 18 }}>
      <Text
        style={{
          fontSize: 11,
          fontWeight: "700",
          color: "#6B7280",
          letterSpacing: 0.5,
          marginBottom: 8,
        }}
      >
        {label}
      </Text>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          backgroundColor: editable ? "#FFFFFF" : "#F9FAFB",
          borderRadius: 14,
          borderWidth: 1.5,
          borderColor: value ? "#2563EB" : "#E5E7EB",
          paddingHorizontal: 14,
          paddingVertical: 12,
        }}
      >
        <Icon size={18} color={value ? "#2563EB" : "#9CA3AF"} strokeWidth={2} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#D1D5DB"
          editable={editable}
          style={{
            flex: 1,
            fontSize: 15,
            fontWeight: "600",
            color: editable ? "#111827" : "#9CA3AF",
          }}
        />
      </View>
    </View>
  );
}

export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { data: user } = useUser();
  const qc = useQueryClient();

  const [toast, setToast] = useState({
    visible: false,
    message: "",
    type: "success",
  });
  const showToast = (message, type = "success") =>
    setToast({ visible: true, message, type });

  // Form state — initialised from user immediately so Save is never blocked by missing doctor
  const [name, setName] = useState(user?.name || "");
  const [specialization, setSpecialization] = useState("");
  const [initialised, setInitialised] = useState(false);

  const { data: doctor, isLoading } = useQuery({
    queryKey: ["doctor", user?.email],
    queryFn: () => fetchDoctorByEmail(user?.email),
    enabled: !!user?.email,
  });

  // Pre-fill once doctor (or user) data arrives — only on first load
  useEffect(() => {
    if (initialised) return;
    if (user && doctor !== undefined) {
      setName(doctor?.name || user?.name || "");
      setSpecialization(doctor?.specialization || "");
      setInitialised(true);
    }
  }, [doctor, user, initialised]);

  const updateMutation = useMutation({
    mutationFn: async (data) => {
      const r = await fetchWithAuth(`${BASE}/api/doctors`, {
        method: "POST",
        body: JSON.stringify(data),
      });
      const json = await r.json();
      if (!r.ok) {
        throw new Error(json?.error || `Server error ${r.status}`);
      }
      return json;
    },
    onSuccess: () => {
      qc.invalidateQueries(["doctor"]);
      showToast("Profile updated successfully!", "success");
      setTimeout(() => router.back(), 1500);
    },
    onError: (e) => {
      showToast(e.message || "Failed to update profile", "error");
    },
  });

  const handleSave = () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      showToast("Full name is required", "error");
      return;
    }
    if (!user?.email) {
      showToast("User email not found. Please sign in again.", "error");
      return;
    }
    updateMutation.mutate({
      name: trimmedName,
      email: user.email,
      role: "doctor",
      specialization: specialization.trim(),
    });
  };

  // Always allow saving when name is filled — avoid false "no changes" states
  const canSave = name.trim().length > 0 && !updateMutation.isPending;

  if (isLoading && !initialised) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#F8FAFC",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  const initials = (name || user?.name || "DR")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <KeyboardAvoidingAnimatedView style={{ flex: 1 }} behavior="padding">
      <View style={{ flex: 1, backgroundColor: "#F8FAFC" }}>
        <StatusBar style="dark" />

        <Toast
          message={toast.message}
          type={toast.type}
          visible={toast.visible}
          onHide={() => setToast((t) => ({ ...t, visible: false }))}
        />

        {/* Header */}
        <View
          style={{
            backgroundColor: "#FFFFFF",
            paddingTop: insets.top + 4,
            paddingHorizontal: 20,
            paddingBottom: 16,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.04,
            shadowRadius: 6,
            elevation: 2,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <TouchableOpacity
              onPress={() => router.back()}
              style={{
                width: 36,
                height: 36,
                borderRadius: 12,
                backgroundColor: "#F3F4F6",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ChevronLeft size={20} color="#374151" strokeWidth={2.5} />
            </TouchableOpacity>
            <View style={{ flex: 1, alignItems: "center" }}>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "800",
                  color: "#111827",
                  letterSpacing: -0.3,
                }}
              >
                Account Settings
              </Text>
            </View>
            <View style={{ width: 36 }} />
          </View>
        </View>

        <ScrollView
          contentContainerStyle={{
            padding: 20,
            paddingBottom: insets.bottom + 110,
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* Avatar */}
          <View style={{ alignItems: "center", marginBottom: 28 }}>
            <View
              style={{
                width: 80,
                height: 80,
                borderRadius: 40,
                backgroundColor: "#1E3A8A",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 12,
                shadowColor: "#1E3A8A",
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.25,
                shadowRadius: 12,
              }}
            >
              <Text
                style={{ fontSize: 28, fontWeight: "900", color: "#FFFFFF" }}
              >
                {initials}
              </Text>
            </View>
            <Text style={{ fontSize: 13, color: "#9CA3AF", fontWeight: "500" }}>
              Update your profile information
            </Text>
          </View>

          {/* Form */}
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 16,
              padding: 18,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.04,
              shadowRadius: 8,
              elevation: 2,
            }}
          >
            <InputField
              icon={User}
              label="FULL NAME"
              value={name}
              onChangeText={setName}
              placeholder="Enter your full name"
            />
            <InputField
              icon={Mail}
              label="EMAIL ADDRESS"
              value={user?.email || ""}
              placeholder="Email"
              editable={false}
            />
            <InputField
              icon={Award}
              label="SPECIALIZATION"
              value={specialization}
              onChangeText={setSpecialization}
              placeholder="e.g., Cardiology, Pediatrics"
            />
          </View>
        </ScrollView>

        {/* Save Button */}
        <View
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: "#FFFFFF",
            paddingHorizontal: 20,
            paddingTop: 12,
            paddingBottom: insets.bottom + 12,
            borderTopWidth: 1,
            borderTopColor: "#F3F4F6",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: -4 },
            shadowOpacity: 0.06,
            shadowRadius: 12,
            elevation: 8,
          }}
        >
          <TouchableOpacity
            onPress={handleSave}
            disabled={!canSave}
            style={{
              backgroundColor: canSave ? "#2563EB" : "#E5E7EB",
              borderRadius: 16,
              padding: 16,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            {updateMutation.isPending ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Save
                size={18}
                color={canSave ? "#FFFFFF" : "#9CA3AF"}
                strokeWidth={2.5}
              />
            )}
            <Text
              style={{
                fontSize: 15,
                fontWeight: "700",
                color: canSave ? "#FFFFFF" : "#9CA3AF",
              }}
            >
              {updateMutation.isPending ? "Saving..." : "Save Changes"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingAnimatedView>
  );
}
