import { View, Text } from "react-native";
import { format, parseISO } from "date-fns";
import { ClipboardList } from "lucide-react-native";

export function RecentHandoversList({ handovers }) {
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
          Recent Handovers
        </Text>
        <ClipboardList size={16} color="#9CA3AF" />
      </View>
      {handovers.length > 0 ? (
        handovers.map((h, i) => (
          <View
            key={i}
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 16,
              padding: 14,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.04,
              shadowRadius: 8,
              elevation: 2,
              gap: 8,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <View
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 14,
                    backgroundColor: "#DBEAFE",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: "800",
                      color: "#2563EB",
                    }}
                  >
                    {(h.doctor_name || "?")[0]}
                  </Text>
                </View>
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: "700",
                    color: "#111827",
                  }}
                >
                  {h.doctor_name}
                </Text>
              </View>
              <Text style={{ fontSize: 11, color: "#9CA3AF" }}>
                {format(parseISO(h.handover_date), "MMM d")}
              </Text>
            </View>
            <Text
              style={{ fontSize: 12, color: "#6B7280", lineHeight: 18 }}
              numberOfLines={2}
            >
              {h.patient_details}
            </Text>
          </View>
        ))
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
            No recent handovers
          </Text>
        </View>
      )}
    </View>
  );
}
