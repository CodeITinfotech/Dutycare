import { View, Text } from "react-native";
import { ArrowRightLeft } from "lucide-react-native";

export function RecentSwapsList({ swaps }) {
  if (swaps.length === 0) return null;

  return (
    <View style={{ gap: 10 }}>
      <Text style={{ fontSize: 15, fontWeight: "800", color: "#111827" }}>
        Recent Swaps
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
        {swaps.map((swap, i) => (
          <View key={swap.id}>
            {i > 0 && (
              <View
                style={{
                  height: 1,
                  backgroundColor: "#F3F4F6",
                  marginHorizontal: 16,
                }}
              />
            )}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                padding: 14,
                gap: 12,
              }}
            >
              <ArrowRightLeft size={16} color="#6B7280" strokeWidth={2} />
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: "600",
                    color: "#111827",
                  }}
                >
                  {swap.requester_name} → {swap.target_name}
                </Text>
                <Text style={{ fontSize: 11, color: "#9CA3AF" }}>
                  {swap.shift_type} shift
                </Text>
              </View>
              <View
                style={{
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  borderRadius: 20,
                  backgroundColor:
                    swap.status === "accepted"
                      ? "#F0FDF4"
                      : swap.status === "rejected"
                        ? "#FEF2F2"
                        : "#FFF7ED",
                }}
              >
                <Text
                  style={{
                    fontSize: 10,
                    fontWeight: "700",
                    color:
                      swap.status === "accepted"
                        ? "#16A34A"
                        : swap.status === "rejected"
                          ? "#DC2626"
                          : "#EA580C",
                  }}
                >
                  {swap.status.toUpperCase()}
                </Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}
