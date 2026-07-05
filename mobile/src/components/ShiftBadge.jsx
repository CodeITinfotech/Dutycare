import { View, Text } from "react-native";
import {
  Sun,
  Moon,
  Clock,
  Coffee,
  Building2,
  Stethoscope,
  MapPin,
  Leaf,
} from "lucide-react-native";

const SHIFT_CONFIG = {
  day: {
    label: "Day",
    bg: "#DBEAFE",
    color: "#2563EB",
    Icon: Sun,
  },
  night: {
    label: "Night",
    bg: "#EDE9FE",
    color: "#7C3AED",
    Icon: Moon,
  },
  post: {
    label: "Post Duty",
    bg: "#FEF3C7",
    color: "#D97706",
    Icon: Clock,
  },
  off: {
    label: "Off",
    bg: "#F3F4F6",
    color: "#6B7280",
    Icon: Coffee,
  },
  rmd_thane: {
    label: "RMD Thane",
    bg: "#DCFCE7",
    color: "#059669",
    Icon: Building2,
  },
  opd: {
    label: "OPD",
    bg: "#E0F2FE",
    color: "#0891B2",
    Icon: Stethoscope,
  },
  rmd_guleli: {
    label: "RMD Guleli",
    bg: "#FCE7F3",
    color: "#DB2777",
    Icon: MapPin,
  },
  rmd_advoi: {
    label: "RMD Advoi",
    bg: "#FEE2E2",
    color: "#DC2626",
    Icon: MapPin,
  },
  leave: {
    label: "Leave",
    bg: "#FFF7ED",
    color: "#EA580C",
    Icon: Leaf,
  },
};

export function ShiftBadge({ type, small }) {
  const cfg = SHIFT_CONFIG[type] || {
    label: type || "Shift",
    bg: "#F3F4F6",
    color: "#6B7280",
    Icon: Clock,
  };
  const { label, bg, color, Icon } = cfg;

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingHorizontal: small ? 7 : 10,
        paddingVertical: small ? 3 : 5,
        borderRadius: 20,
        backgroundColor: bg,
      }}
    >
      <Icon size={small ? 10 : 12} color={color} strokeWidth={2.5} />
      <Text
        style={{
          fontSize: small ? 10 : 11,
          fontWeight: "700",
          color,
        }}
      >
        {label}
      </Text>
    </View>
  );
}
