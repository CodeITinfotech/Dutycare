import { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, Alert } from "react-native";
import { useQueryClient } from "@tanstack/react-query";
import { Wand2 } from "lucide-react-native";
import { format } from "date-fns";
import { generateSchedule } from "@/utils/api/scheduleApi";

const MONTHS = [
  { val: "01", label: "January" },
  { val: "02", label: "February" },
  { val: "03", label: "March" },
  { val: "04", label: "April" },
  { val: "05", label: "May" },
  { val: "06", label: "June" },
  { val: "07", label: "July" },
  { val: "08", label: "August" },
  { val: "09", label: "September" },
  { val: "10", label: "October" },
  { val: "11", label: "November" },
  { val: "12", label: "December" },
];

export function GenerateScheduleCard() {
  const queryClient = useQueryClient();
  const [generating, setGenerating] = useState(false);
  const [selMonth, setSelMonth] = useState(format(new Date(), "MM"));
  const selYear = format(new Date(), "yyyy");

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await generateSchedule(selYear, selMonth);
      if (res.ok) {
        Alert.alert("✅ Success", "Duty schedule generated successfully!");
        queryClient.invalidateQueries({ queryKey: ["schedule"] });
      } else {
        Alert.alert("Error", "Failed to generate schedule. Please try again.");
      }
    } catch (e) {
      Alert.alert("Error", "Something went wrong. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 18,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
      }}
    >
      <Text
        style={{
          fontSize: 15,
          fontWeight: "800",
          color: "#111827",
          marginBottom: 4,
        }}
      >
        Generate Duty Schedule
      </Text>
      <Text style={{ fontSize: 12, color: "#9CA3AF", marginBottom: 14 }}>
        Auto-distribute shifts respecting all leave plans
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginBottom: 14 }}
      >
        <View style={{ flexDirection: "row", gap: 8 }}>
          {MONTHS.map((m) => (
            <TouchableOpacity
              key={m.val}
              onPress={() => setSelMonth(m.val)}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 8,
                borderRadius: 20,
                backgroundColor: selMonth === m.val ? "#7C3AED" : "#F3F4F6",
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "700",
                  color: selMonth === m.val ? "#FFFFFF" : "#6B7280",
                }}
              >
                {m.label.slice(0, 3)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <TouchableOpacity
        onPress={handleGenerate}
        disabled={generating}
        style={{
          backgroundColor: "#7C3AED",
          borderRadius: 14,
          paddingVertical: 14,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          opacity: generating ? 0.7 : 1,
        }}
      >
        <Wand2 size={16} color="#FFFFFF" strokeWidth={2.5} />
        <Text style={{ color: "#FFFFFF", fontSize: 14, fontWeight: "800" }}>
          {generating
            ? "Generating…"
            : `Generate ${MONTHS.find((m) => m.val === selMonth)?.label} ${selYear}`}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
