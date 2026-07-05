import { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, Switch } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { useUser } from "@/utils/auth/useUser";
import { useAuth } from "@/utils/auth/useAuth";
import { useRouter } from "expo-router";
import { fetchWithAuth } from "@/utils/fetchWithAuth";
import { format } from "date-fns";
import {
  User,
  Stethoscope,
  Calendar,
  LogOut,
  Bell,
  ChevronRight,
  Award,
  Clock,
  Moon,
  Sun,
  Settings,
} from "lucide-react-native";
import { StatusBar } from "expo-status-bar";
import { Toast } from "@/components/Toast";

const BASE =
  process.env.EXPO_PUBLIC_BASE_URL ||
  process.env.EXPO_PUBLIC_PROXY_BASE_URL ||
  "";

function fetchDoctorByEmail(email) {
  return fetchWithAuth(
    `${BASE}/api/doctors?email=${encodeURIComponent(email)}`,
  ).then((r) => r.json());
}
function fetchSchedule(month) {
  return fetchWithAuth(`${BASE}/api/schedule?month=${month}`).then((r) =>
    r.json(),
  );
}
function fetchLeaves(doctorId) {
  return fetchWithAuth(`${BASE}/api/leave-plans?doctorId=${doctorId}`).then(
    (r) => r.json(),
  );
}

function SettingRow({
  icon: Icon,
  label,
  value,
  onPress,
  toggle,
  toggled,
  onToggle,
  color = "#374151",
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={toggle ? 1 : 0.7}
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 14,
        paddingHorizontal: 16,
        gap: 14,
      }}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          backgroundColor: "#F3F4F6",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon size={18} color={color} strokeWidth={2} />
      </View>
      <Text
        style={{
          flex: 1,
          fontSize: 15,
          fontWeight: "600",
          color: color === "#374151" ? "#111827" : color,
        }}
      >
        {label}
      </Text>
      {toggle ? (
        <Switch
          value={toggled}
          onValueChange={onToggle}
          trackColor={{ false: "#E5E7EB", true: "#BFDBFE" }}
          thumbColor={toggled ? "#2563EB" : "#9CA3AF"}
        />
      ) : value ? (
        <Text style={{ fontSize: 13, color: "#9CA3AF" }}>{value}</Text>
      ) : (
        <ChevronRight size={16} color="#D1D5DB" />
      )}
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { data: user } = useUser();
  const { signOut } = useAuth();
  const router = useRouter();
  const [notifications, setNotifications] = useState(true);
  const [toast, setToast] = useState({
    visible: false,
    message: "",
    type: "success",
  });
  const showToast = (message, type = "success") =>
    setToast({ visible: true, message, type });

  const thisMonth = format(new Date(), "yyyy-MM");

  const { data: doctor } = useQuery({
    queryKey: ["doctor", user?.email],
    queryFn: () => fetchDoctorByEmail(user?.email),
    enabled: !!user?.email,
  });

  const { data: schedule } = useQuery({
    queryKey: ["schedule", thisMonth],
    queryFn: () => fetchSchedule(thisMonth),
    enabled: true,
  });

  const { data: leaves } = useQuery({
    queryKey: ["leaves", doctor?.id],
    queryFn: () => fetchLeaves(doctor?.id),
    enabled: !!doctor?.id,
  });

  const scheduleArray = Array.isArray(schedule) ? schedule : [];
  const leavesArray = Array.isArray(leaves) ? leaves : [];

  const myDuties = scheduleArray.filter((s) => s.doctor_id === doctor?.id);
  const dayDuties = myDuties.filter((s) => s.shift_type === "day").length;
  const nightDuties = myDuties.filter((s) => s.shift_type === "night").length;
  const approvedLeaves = leavesArray.filter(
    (l) => l.status === "approved",
  ).length;

  const initials = (user?.name || "DR")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleSignOut = () => {
    showToast("Signing you out…", "success");
    setTimeout(() => signOut(), 900);
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#F8FAFC" }}>
      <StatusBar style="dark" />
      <Toast
        message={toast.message}
        type={toast.type}
        visible={toast.visible}
        onHide={() => setToast((t) => ({ ...t, visible: false }))}
      />

      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header */}
        <View
          style={{
            backgroundColor: "#FFFFFF",
            paddingTop: insets.top + 16,
            paddingHorizontal: 20,
            paddingBottom: 28,
            alignItems: "center",
          }}
        >
          {/* Avatar */}
          <View
            style={{
              width: 80,
              height: 80,
              borderRadius: 40,
              backgroundColor: "#1E3A8A",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 14,
              shadowColor: "#1E3A8A",
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.25,
              shadowRadius: 12,
            }}
          >
            <Text style={{ fontSize: 28, fontWeight: "900", color: "#FFFFFF" }}>
              {initials}
            </Text>
          </View>

          <Text
            style={{
              fontSize: 22,
              fontWeight: "800",
              color: "#111827",
              letterSpacing: -0.3,
            }}
          >
            {user?.name || "Doctor"}
          </Text>
          <Text style={{ fontSize: 14, color: "#9CA3AF", marginTop: 2 }}>
            {user?.email}
          </Text>

          {/* Role Badge */}
          <View
            style={{
              marginTop: 10,
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                backgroundColor: "#EFF6FF",
                borderRadius: 20,
                paddingHorizontal: 14,
                paddingVertical: 6,
              }}
            >
              <Stethoscope size={13} color="#2563EB" strokeWidth={2.5} />
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "700",
                  color: "#2563EB",
                }}
              >
                Doctor
                {doctor?.specialization ? ` · ${doctor.specialization}` : ""}
              </Text>
            </View>
          </View>
        </View>

        {/* Stats Row */}
        <View
          style={{
            flexDirection: "row",
            gap: 10,
            paddingHorizontal: 16,
            paddingTop: 16,
          }}
        >
          {[
            {
              label: "Day Duties",
              value: dayDuties,
              icon: Sun,
              color: "#2563EB",
              bg: "#EFF6FF",
            },
            {
              label: "Night Duties",
              value: nightDuties,
              icon: Moon,
              color: "#7C3AED",
              bg: "#F5F3FF",
            },
            {
              label: "Leaves Taken",
              value: approvedLeaves,
              icon: Calendar,
              color: "#059669",
              bg: "#D1FAE5",
            },
          ].map((stat) => (
            <View
              key={stat.label}
              style={{
                flex: 1,
                backgroundColor: stat.bg,
                borderRadius: 14,
                padding: 14,
                alignItems: "center",
              }}
            >
              <stat.icon
                size={18}
                color={stat.color}
                strokeWidth={2}
                style={{ marginBottom: 6 }}
              />
              <Text
                style={{ fontSize: 20, fontWeight: "900", color: stat.color }}
              >
                {stat.value}
              </Text>
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: "600",
                  color: stat.color,
                  opacity: 0.7,
                  textAlign: "center",
                }}
              >
                {stat.label}
              </Text>
            </View>
          ))}
        </View>

        {/* Settings Sections */}
        <View style={{ marginTop: 20, paddingHorizontal: 16, gap: 12 }}>
          {/* Account */}
          <Text
            style={{
              fontSize: 12,
              fontWeight: "700",
              color: "#9CA3AF",
              letterSpacing: 0.5,
              paddingHorizontal: 4,
            }}
          >
            ACCOUNT
          </Text>
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 16,
              overflow: "hidden",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.04,
              shadowRadius: 4,
              elevation: 1,
            }}
          >
            <SettingRow icon={User} label="Full Name" value={user?.name} />
            <View
              style={{
                height: 1,
                backgroundColor: "#F3F4F6",
                marginHorizontal: 16,
              }}
            />
            <SettingRow
              icon={Settings}
              label="Account Settings"
              onPress={() => router.push("/account")}
            />
            <View
              style={{
                height: 1,
                backgroundColor: "#F3F4F6",
                marginHorizontal: 16,
              }}
            />
            <SettingRow
              icon={Award}
              label="Specialization"
              value={doctor?.specialization || "Not set"}
            />
            <View
              style={{
                height: 1,
                backgroundColor: "#F3F4F6",
                marginHorizontal: 16,
              }}
            />
            <SettingRow icon={Stethoscope} label="Role" value="Doctor" />
          </View>

          {/* Preferences */}
          <Text
            style={{
              fontSize: 12,
              fontWeight: "700",
              color: "#9CA3AF",
              letterSpacing: 0.5,
              paddingHorizontal: 4,
              marginTop: 4,
            }}
          >
            PREFERENCES
          </Text>
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 16,
              overflow: "hidden",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.04,
              shadowRadius: 4,
              elevation: 1,
            }}
          >
            <SettingRow
              icon={Bell}
              label="Duty Reminders"
              toggle
              toggled={notifications}
              onToggle={setNotifications}
            />
            <View
              style={{
                height: 1,
                backgroundColor: "#F3F4F6",
                marginHorizontal: 16,
              }}
            />
            <SettingRow
              icon={Clock}
              label="This Month's Duties"
              value={`${myDuties.length} shifts`}
            />
          </View>

          {/* Danger Zone */}
          <Text
            style={{
              fontSize: 12,
              fontWeight: "700",
              color: "#9CA3AF",
              letterSpacing: 0.5,
              paddingHorizontal: 4,
              marginTop: 4,
            }}
          >
            SESSION
          </Text>
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 16,
              overflow: "hidden",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.04,
              shadowRadius: 4,
              elevation: 1,
            }}
          >
            <SettingRow
              icon={LogOut}
              label="Sign Out"
              onPress={handleSignOut}
              color="#DC2626"
            />
          </View>

          {/* Footer */}
          <View style={{ alignItems: "center", paddingVertical: 16 }}>
            <Text style={{ fontSize: 12, color: "#D1D5DB", fontWeight: "500" }}>
              DutyCare · Hospital Duty Management
            </Text>
            <Text style={{ fontSize: 11, color: "#E5E7EB", marginTop: 2 }}>
              v1.0.0
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
