import { View, Text, TouchableOpacity } from "react-native";
import { format, parseISO } from "date-fns";
import { Check, X } from "lucide-react-native";

export function PendingLeavesList({ pendingLeaves, onLeaveAction }) {
  return (
    <View style={{ gap: 10 }}>
      <Text style={{ fontSize: 15, fontWeight: "800", color: "#111827" }}>
        Pending Leaves
        {pendingLeaves.length > 0 ? ` (${pendingLeaves.length})` : ""}
      </Text>
      {pendingLeaves.length > 0 ? (
        pendingLeaves.map((leave) => (
          <View
            key={leave.id}
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 16,
              padding: 14,
              flexDirection: "row",
              alignItems: "center",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.04,
              shadowRadius: 4,
              elevation: 1,
            }}
          >
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "700",
                  color: "#111827",
                }}
              >
                {leave.doctor_name || "Doctor"}
              </Text>
              <Text style={{ fontSize: 12, color: "#6B7280", marginTop: 2 }}>
                {format(parseISO(leave.start_date), "MMM dd")} –{" "}
                {format(parseISO(leave.end_date), "MMM dd")}
              </Text>
              {leave.notes ? (
                <Text
                  style={{
                    fontSize: 11,
                    color: "#9CA3AF",
                    marginTop: 2,
                    fontStyle: "italic",
                  }}
                >
                  "{leave.notes}"
                </Text>
              ) : null}
            </View>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <TouchableOpacity
                onPress={() => onLeaveAction(leave.id, "rejected")}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: "#FEF2F2",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <X size={16} color="#DC2626" strokeWidth={2.5} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => onLeaveAction(leave.id, "approved")}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: "#F0FDF4",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Check size={16} color="#16A34A" strokeWidth={2.5} />
              </TouchableOpacity>
            </View>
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
            No pending leave requests ✓
          </Text>
        </View>
      )}
    </View>
  );
}
