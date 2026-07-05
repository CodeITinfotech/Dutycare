import { Tabs } from "expo-router";
import {
  CalendarDays,
  CalendarCheck,
  Home,
  ClipboardList,
  UserCircle,
} from "lucide-react-native";
import { Platform, View, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

function TabIcon({ icon: Icon, color, focused, label, isCenter }) {
  if (isCenter) {
    return (
      <View
        style={{
          width: 58,
          height: 58,
          borderRadius: 29,
          backgroundColor: focused ? "#1D4ED8" : "#2563EB",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: Platform.OS === "ios" ? 22 : 26,
          shadowColor: "#2563EB",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.5,
          shadowRadius: 16,
          elevation: 12,
          borderWidth: 3,
          borderColor: "rgba(255,255,255,0.25)",
        }}
      >
        <Icon size={26} color="#FFFFFF" strokeWidth={focused ? 2.5 : 2} />
      </View>
    );
  }

  return (
    <View style={{ alignItems: "center", justifyContent: "center", width: 56 }}>
      <View
        style={{
          width: 44,
          height: 30,
          borderRadius: 15,
          backgroundColor: focused ? "#EFF6FF" : "transparent",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 2,
        }}
      >
        <Icon
          size={21}
          color={focused ? "#2563EB" : "#94A3B8"}
          strokeWidth={focused ? 2.5 : 1.8}
        />
      </View>
    </View>
  );
}

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: "#FFFFFF",
          borderTopWidth: 0,
          elevation: 0,
          shadowColor: "#0F172A",
          shadowOffset: { width: 0, height: -12 },
          shadowOpacity: 0.08,
          shadowRadius: 24,
          paddingBottom: Platform.OS === "ios" ? insets.bottom : 8,
          paddingTop: 6,
          paddingHorizontal: 8,
        },
        tabBarActiveTintColor: "#2563EB",
        tabBarInactiveTintColor: "#94A3B8",
        tabBarShowLabel: true,
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "700",
          letterSpacing: 0.2,
          marginTop: 0,
        },
      }}
    >
      <Tabs.Screen
        name="schedule"
        options={{
          title: "Schedule",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              icon={CalendarDays}
              color={color}
              focused={focused}
              label="Schedule"
            />
          ),
        }}
      />

      <Tabs.Screen
        name="leaves"
        options={{
          title: "Leaves",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              icon={CalendarCheck}
              color={color}
              focused={focused}
              label="Leaves"
            />
          ),
        }}
      />

      <Tabs.Screen
        name="index"
        options={{
          title: "Today",
          tabBarActiveTintColor: "#2563EB",
          tabBarInactiveTintColor: "#2563EB",
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: "800",
            color: "#2563EB",
            letterSpacing: 0.2,
          },
          tabBarIcon: ({ focused }) => (
            <TabIcon icon={Home} focused={focused} isCenter label="Today" />
          ),
        }}
      />

      <Tabs.Screen
        name="handovers"
        options={{
          title: "Handover",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              icon={ClipboardList}
              color={color}
              focused={focused}
              label="Handover"
            />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              icon={UserCircle}
              color={color}
              focused={focused}
              label="Profile"
            />
          ),
        }}
      />
    </Tabs>
  );
}
