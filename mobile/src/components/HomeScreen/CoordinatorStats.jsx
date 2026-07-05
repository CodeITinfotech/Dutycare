import { View, Text } from "react-native";
import { Users, CalendarCheck, ArrowRightLeft } from "lucide-react-native";

export function CoordinatorStats({ doctorCount, pendingCount, swapCount }) {
  const stats = [
    { label: "Doctors", value: doctorCount, Icon: Users },
    { label: "Pending", value: pendingCount, Icon: CalendarCheck },
    { label: "Swaps", value: swapCount, Icon: ArrowRightLeft },
  ];

  return (
    <View style={{ flexDirection: "row", gap: 10, marginTop: 16 }}>
      {stats.map((s) => (
        <View
          key={s.label}
          style={{
            flex: 1,
            backgroundColor: "rgba(255,255,255,0.12)",
            borderRadius: 14,
            padding: 12,
            alignItems: "center",
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.15)",
          }}
        >
          <s.Icon size={16} color="#DDD6FE" strokeWidth={2} />
          <Text
            style={{
              color: "#FFFFFF",
              fontSize: 20,
              fontWeight: "900",
              marginTop: 4,
            }}
          >
            {s.value}
          </Text>
          <Text
            style={{
              color: "#C4B5FD",
              fontSize: 9,
              fontWeight: "600",
              textAlign: "center",
              marginTop: 2,
            }}
          >
            {s.label.toUpperCase()}
          </Text>
        </View>
      ))}
    </View>
  );
}
