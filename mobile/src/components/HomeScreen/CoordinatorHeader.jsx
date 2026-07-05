import { View, Text, TouchableOpacity } from "react-native";
import { Shield, LogOut } from "lucide-react-native";
import { format } from "date-fns";
import { greeting } from "@/utils/greetings";

export function CoordinatorHeader({ firstName, signOut, insets }) {
  return (
    <View
      style={{
        paddingTop: insets.top + 12,
        paddingHorizontal: 20,
        paddingBottom: 24,
        backgroundColor: "#4C1D95",
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 20,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: "#EDE9FE",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Shield size={20} color="#7C3AED" strokeWidth={2} />
          </View>
          <View>
            <Text
              style={{
                color: "#C4B5FD",
                fontSize: 11,
                fontWeight: "600",
                letterSpacing: 0.5,
              }}
            >
              DUTYCARE · COORDINATOR
            </Text>
            <Text style={{ color: "#DDD6FE", fontSize: 11 }}>
              {format(new Date(), "EEEE, MMM d")}
            </Text>
          </View>
        </View>
        <TouchableOpacity onPress={signOut} style={{ padding: 8 }}>
          <LogOut size={18} color="#C4B5FD" strokeWidth={2} />
        </TouchableOpacity>
      </View>

      <Text style={{ color: "#DDD6FE", fontSize: 14, marginBottom: 2 }}>
        {greeting()},
      </Text>
      <Text
        style={{
          color: "#FFFFFF",
          fontSize: 26,
          fontWeight: "800",
          letterSpacing: -0.5,
        }}
      >
        {firstName} 🛡️
      </Text>
    </View>
  );
}
