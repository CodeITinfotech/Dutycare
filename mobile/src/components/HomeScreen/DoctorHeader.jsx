import { View, Text, TouchableOpacity } from "react-native";
import {
  Stethoscope,
  LogOut,
  Sun,
  Moon,
  CalendarCheck,
  ClipboardList,
  Users,
} from "lucide-react-native";
import { format } from "date-fns";
import { greeting } from "@/utils/greetings";
import { ShiftBadge } from "@/components/ShiftBadge";

export function DoctorHeader({
  firstName,
  todayDuties,
  signOut,
  insets,
  pendingCount = 0,
  teamCount = 0,
  myShifts = 0,
}) {
  return (
    <View
      style={{
        paddingTop: insets.top + 12,
        paddingHorizontal: 20,
        paddingBottom: 24,
        backgroundColor: "#1E3A8A",
      }}
    >
      {/* Top row */}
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
              backgroundColor: "#DBEAFE",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Stethoscope size={20} color="#2563EB" strokeWidth={2} />
          </View>
          <View>
            <Text
              style={{
                color: "#93C5FD",
                fontSize: 11,
                fontWeight: "600",
                letterSpacing: 0.5,
              }}
            >
              DUTYCARE
            </Text>
            <Text style={{ color: "#BFDBFE", fontSize: 11 }}>
              {format(new Date(), "EEEE, MMM d")}
            </Text>
          </View>
        </View>
        <TouchableOpacity onPress={signOut} style={{ padding: 8 }}>
          <LogOut size={18} color="#93C5FD" strokeWidth={2} />
        </TouchableOpacity>
      </View>

      <Text style={{ color: "#BFDBFE", fontSize: 14, marginBottom: 2 }}>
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
        {firstName} 👋
      </Text>

      {/* Quick stats */}
      <View style={{ flexDirection: "row", gap: 10, marginTop: 16 }}>
        {[
          { label: "MY SHIFTS", value: myShifts, Icon: CalendarCheck },
          { label: "PENDING", value: pendingCount, Icon: ClipboardList },
          { label: "TEAM", value: teamCount, Icon: Users },
        ].map((s) => (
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
            <s.Icon size={15} color="#BFDBFE" strokeWidth={2} />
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
                color: "#93C5FD",
                fontSize: 9,
                fontWeight: "600",
                marginTop: 2,
              }}
            >
              {s.label}
            </Text>
          </View>
        ))}
      </View>

      {/* Today's duty */}
      {todayDuties.length > 0 ? (
        <View
          style={{
            marginTop: 14,
            backgroundColor: "rgba(255,255,255,0.12)",
            borderRadius: 16,
            padding: 14,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.15)",
          }}
        >
          <View style={{ gap: 4 }}>
            <Text
              style={{
                color: "#93C5FD",
                fontSize: 11,
                fontWeight: "700",
                letterSpacing: 0.5,
              }}
            >
              TODAY'S DUTY
            </Text>
            {todayDuties.map((d, i) => (
              <View
                key={i}
                style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
              >
                <ShiftBadge type={d.shift_type} small />
                <Text
                  style={{ color: "#FFFFFF", fontSize: 13, fontWeight: "600" }}
                >
                  {d.shift_type === "night"
                    ? "5:00 PM – 10:00 AM"
                    : "9:00 AM – 5:00 PM"}
                </Text>
              </View>
            ))}
          </View>
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: "rgba(255,255,255,0.15)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {todayDuties[0]?.shift_type === "night" ? (
              <Moon size={20} color="#C4B5FD" />
            ) : (
              <Sun size={20} color="#FCD34D" />
            )}
          </View>
        </View>
      ) : (
        <View
          style={{
            marginTop: 14,
            backgroundColor: "rgba(255,255,255,0.08)",
            borderRadius: 16,
            padding: 14,
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.1)",
          }}
        >
          <Text style={{ color: "#93C5FD", fontSize: 12, fontWeight: "600" }}>
            No duty scheduled today ✓
          </Text>
        </View>
      )}
    </View>
  );
}
