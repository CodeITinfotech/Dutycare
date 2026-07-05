import { View, Text } from "react-native";
import { format, parseISO } from "date-fns";
import { ChevronRight } from "lucide-react-native";
import { ShiftBadge } from "@/components/ShiftBadge";

export function UpcomingDutiesList({ duties }) {
  return (
    <View style={{ gap: 12 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text
          style={{
            fontSize: 17,
            fontWeight: "800",
            color: "#111827",
            letterSpacing: -0.3,
          }}
        >
          Upcoming Duties
        </Text>
        <Text style={{ fontSize: 12, color: "#6B7280", fontWeight: "600" }}>
          {duties.length} shifts
        </Text>
      </View>
      {duties.length > 0 ? (
        duties.map((duty, i) => {
          const d = parseISO(duty.duty_date);
          const night = duty.shift_type === "night";
          return (
            <View
              key={i}
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: 16,
                padding: 14,
                flexDirection: "row",
                alignItems: "center",
                gap: 14,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.04,
                shadowRadius: 8,
                elevation: 2,
              }}
            >
              <View
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  backgroundColor: night ? "#F5F3FF" : "#EFF6FF",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{
                    fontSize: 10,
                    fontWeight: "800",
                    color: night ? "#7C3AED" : "#2563EB",
                  }}
                >
                  {format(d, "MMM").toUpperCase()}
                </Text>
                <Text
                  style={{
                    fontSize: 22,
                    fontWeight: "900",
                    color: night ? "#7C3AED" : "#2563EB",
                    lineHeight: 26,
                  }}
                >
                  {format(d, "d")}
                </Text>
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "700",
                    color: "#111827",
                  }}
                >
                  {format(d, "EEEE")}
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <ShiftBadge type={duty.shift_type} small />
                  <Text style={{ fontSize: 12, color: "#6B7280" }}>
                    {night ? "5:00 PM – 10:00 AM" : "9:00 AM – 5:00 PM"}
                  </Text>
                </View>
              </View>
              <ChevronRight size={16} color="#D1D5DB" />
            </View>
          );
        })
      ) : (
        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 16,
            padding: 28,
            alignItems: "center",
            borderWidth: 1,
            borderColor: "#E5E7EB",
            borderStyle: "dashed",
          }}
        >
          <Text style={{ fontSize: 13, color: "#9CA3AF", fontWeight: "500" }}>
            No upcoming duties scheduled
          </Text>
        </View>
      )}
    </View>
  );
}
