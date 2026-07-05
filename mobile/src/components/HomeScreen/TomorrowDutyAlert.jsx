import { View, Text } from "react-native";
import { Bell } from "lucide-react-native";

export function TomorrowDutyAlert({ tomorrowDuties }) {
  if (tomorrowDuties.length === 0) return null;

  return (
    <View style={{ margin: 16, marginBottom: 0 }}>
      <View
        style={{
          backgroundColor: "#FFF7ED",
          borderRadius: 16,
          padding: 14,
          borderWidth: 1,
          borderColor: "#FED7AA",
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
        }}
      >
        <View
          style={{
            width: 38,
            height: 38,
            borderRadius: 12,
            backgroundColor: "#FFEDD5",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Bell size={18} color="#EA580C" strokeWidth={2} />
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 11,
              fontWeight: "700",
              color: "#EA580C",
              letterSpacing: 0.5,
            }}
          >
            TOMORROW
          </Text>
          {tomorrowDuties.map((d, i) => (
            <Text
              key={i}
              style={{
                fontSize: 13,
                fontWeight: "600",
                color: "#7C2D12",
              }}
            >
              {d.shift_type === "night" ? "🌙 Night Shift" : "☀️ Day Shift"}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
}
