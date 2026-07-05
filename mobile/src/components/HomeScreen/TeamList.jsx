import { View, Text } from "react-native";

export function TeamList({ doctors }) {
  return (
    <View style={{ gap: 10 }}>
      <Text style={{ fontSize: 15, fontWeight: "800", color: "#111827" }}>
        Team ({doctors.length})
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
        {doctors.length === 0 ? (
          <View style={{ padding: 20, alignItems: "center" }}>
            <Text style={{ fontSize: 13, color: "#9CA3AF" }}>
              No doctors registered yet
            </Text>
          </View>
        ) : (
          doctors.slice(0, 8).map((doc, i) => (
            <View key={doc.id}>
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
                <View
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 19,
                    backgroundColor: "#EFF6FF",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: "800",
                      color: "#2563EB",
                    }}
                  >
                    {(doc.name || "D")[0]}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: "700",
                      color: "#111827",
                    }}
                  >
                    {doc.name}
                  </Text>
                  <Text style={{ fontSize: 11, color: "#9CA3AF" }}>
                    🩺 {doc.specialization || "Doctor"}
                  </Text>
                </View>
              </View>
            </View>
          ))
        )}
      </View>
    </View>
  );
}
