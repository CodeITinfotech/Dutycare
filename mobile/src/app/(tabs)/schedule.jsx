import { useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Modal,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useUser } from "@/utils/auth/useUser";
import { fetchWithAuth } from "@/utils/fetchWithAuth";
import {
  format,
  startOfWeek,
  endOfWeek,
  addDays,
  addWeeks,
  subWeeks,
  isSameDay,
  isToday,
  parseISO,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
} from "date-fns";
import {
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  ArrowRightLeft,
  X,
  Check,
  Calendar,
} from "lucide-react-native";
import { StatusBar } from "expo-status-bar";

const BASE =
  process.env.EXPO_PUBLIC_BASE_URL ||
  process.env.EXPO_PUBLIC_PROXY_BASE_URL ||
  "";

function fetchSchedule(month) {
  return fetchWithAuth(`${BASE}/api/schedule?month=${month}`).then((r) =>
    r.json(),
  );
}
function fetchDoctors() {
  return fetchWithAuth(`${BASE}/api/doctors`).then((r) => r.json());
}
function fetchDoctorByEmail(email) {
  return fetchWithAuth(
    `${BASE}/api/doctors?email=${encodeURIComponent(email)}`,
  ).then((r) => r.json());
}

function ShiftCard({ duty, isMyDuty, onSwapPress }) {
  const isNight = duty.shift_type === "night";
  return (
    <View
      style={{
        borderRadius: 14,
        padding: 12,
        marginBottom: 8,
        backgroundColor: isNight ? "#F5F3FF" : "#EFF6FF",
        borderLeftWidth: 3,
        borderLeftColor: isNight ? "#7C3AED" : "#2563EB",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <View
        style={{ flexDirection: "row", alignItems: "center", gap: 10, flex: 1 }}
      >
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: isNight ? "#EDE9FE" : "#DBEAFE",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {isNight ? (
            <Moon size={16} color="#7C3AED" strokeWidth={2.5} />
          ) : (
            <Sun size={16} color="#2563EB" strokeWidth={2.5} />
          )}
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 13,
              fontWeight: "700",
              color: isNight ? "#4C1D95" : "#1E3A8A",
            }}
          >
            {duty.doctor_name}
            {isMyDuty ? " (You)" : ""}
          </Text>
          <Text
            style={{
              fontSize: 11,
              color: isNight ? "#7C3AED" : "#3B82F6",
              marginTop: 2,
            }}
          >
            {isNight
              ? "🌙 Night • 5:00 PM – 10:00 AM"
              : "☀️ Day • 9:00 AM – 5:00 PM"}
          </Text>
        </View>
      </View>
      {isMyDuty && (
        <TouchableOpacity
          onPress={() => onSwapPress(duty)}
          style={{
            backgroundColor: isNight ? "#DDD6FE" : "#BFDBFE",
            borderRadius: 10,
            padding: 7,
          }}
        >
          <ArrowRightLeft
            size={14}
            color={isNight ? "#7C3AED" : "#2563EB"}
            strokeWidth={2.5}
          />
        </TouchableOpacity>
      )}
    </View>
  );
}

export default function ScheduleScreen() {
  const insets = useSafeAreaInsets();
  const { data: user } = useUser();
  const qc = useQueryClient();

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(new Date());
  const [swapModal, setSwapModal] = useState(false);
  const [selectedDuty, setSelectedDuty] = useState(null);
  const [targetDoctor, setTargetDoctor] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const monthKey = format(currentMonth, "yyyy-MM");

  const { data: schedule, refetch } = useQuery({
    queryKey: ["schedule", monthKey],
    queryFn: () => fetchSchedule(monthKey),
  });
  const { data: doctors } = useQuery({
    queryKey: ["doctors"],
    queryFn: fetchDoctors,
  });
  const { data: doctor } = useQuery({
    queryKey: ["doctor", user?.email],
    queryFn: () => fetchDoctorByEmail(user?.email),
    enabled: !!user?.email,
  });

  const swapMutation = useMutation({
    mutationFn: ({ schedule_id, requester_id, target_doctor_id }) =>
      fetchWithAuth(`${BASE}/api/swaps`, {
        method: "POST",
        body: JSON.stringify({ schedule_id, requester_id, target_doctor_id }),
      }),
    onSuccess: () => {
      setSwapModal(false);
      setTargetDoctor(null);
      qc.invalidateQueries(["schedule"]);
    },
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  // Build calendar days for the month
  const monthDays = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth),
  });

  // Leading empty days (offset for first day of month)
  const firstDayOffset = startOfMonth(currentMonth).getDay();

  const selectedDayDuties = Array.isArray(schedule)
    ? schedule.filter((s) => isSameDay(parseISO(s.duty_date), selectedDay))
    : [];
  const myDoctorId = doctor?.id;

  const prevMonth = () =>
    setCurrentMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1));
  const nextMonth = () =>
    setCurrentMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1));

  const getDayDutyCount = (day) => {
    return Array.isArray(schedule)
      ? schedule.filter((s) => isSameDay(parseISO(s.duty_date), day)).length
      : 0;
  };
  const hasMine = (day) => {
    return Array.isArray(schedule)
      ? schedule.some(
          (s) =>
            isSameDay(parseISO(s.duty_date), day) && s.doctor_id === myDoctorId,
        )
      : false;
  };

  const DAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

  return (
    <View style={{ flex: 1, backgroundColor: "#F8FAFC" }}>
      <StatusBar style="dark" />

      {/* Header */}
      <View
        style={{
          backgroundColor: "#FFFFFF",
          paddingTop: insets.top + 4,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.04,
          shadowRadius: 6,
          elevation: 2,
        }}
      >
        {/* Month Navigator */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 20,
            paddingVertical: 12,
          }}
        >
          <TouchableOpacity
            onPress={prevMonth}
            style={{
              width: 36,
              height: 36,
              borderRadius: 12,
              backgroundColor: "#F3F4F6",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ChevronLeft size={18} color="#374151" strokeWidth={2.5} />
          </TouchableOpacity>
          <View style={{ alignItems: "center" }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "800",
                color: "#111827",
                letterSpacing: -0.3,
              }}
            >
              {format(currentMonth, "MMMM")}
            </Text>
            <Text style={{ fontSize: 12, color: "#9CA3AF", fontWeight: "600" }}>
              {format(currentMonth, "yyyy")}
            </Text>
          </View>
          <TouchableOpacity
            onPress={nextMonth}
            style={{
              width: 36,
              height: 36,
              borderRadius: 12,
              backgroundColor: "#F3F4F6",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ChevronRight size={18} color="#374151" strokeWidth={2.5} />
          </TouchableOpacity>
        </View>

        {/* Day labels row */}
        <View
          style={{
            flexDirection: "row",
            paddingHorizontal: 12,
            paddingBottom: 4,
          }}
        >
          {DAY_LABELS.map((d, i) => (
            <View key={i} style={{ flex: 1, alignItems: "center" }}>
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "700",
                  color: "#9CA3AF",
                  letterSpacing: 0.5,
                }}
              >
                {d}
              </Text>
            </View>
          ))}
        </View>

        {/* Calendar Grid */}
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            paddingHorizontal: 8,
            paddingBottom: 12,
          }}
        >
          {/* Empty cells for first day offset */}
          {Array.from({ length: firstDayOffset }).map((_, i) => (
            <View
              key={`empty-${i}`}
              style={{ width: `${100 / 7}%`, aspectRatio: 1 }}
            />
          ))}
          {monthDays.map((day) => {
            const isSelected = isSameDay(day, selectedDay);
            const isTodayDay = isToday(day);
            const count = getDayDutyCount(day);
            const mine = hasMine(day);
            return (
              <TouchableOpacity
                key={day.toISOString()}
                onPress={() => setSelectedDay(day)}
                style={{
                  width: `${100 / 7}%`,
                  alignItems: "center",
                  paddingVertical: 4,
                }}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 12,
                    backgroundColor: isSelected
                      ? "#2563EB"
                      : isTodayDay
                        ? "#EFF6FF"
                        : "transparent",
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: isTodayDay && !isSelected ? 1.5 : 0,
                    borderColor: "#93C5FD",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: isSelected || isTodayDay ? "800" : "500",
                      color: isSelected
                        ? "#FFFFFF"
                        : isTodayDay
                          ? "#2563EB"
                          : "#374151",
                    }}
                  >
                    {format(day, "d")}
                  </Text>
                </View>
                {/* Duty dots */}
                {count > 0 && (
                  <View style={{ flexDirection: "row", gap: 2, marginTop: 2 }}>
                    <View
                      style={{
                        width: 4,
                        height: 4,
                        borderRadius: 2,
                        backgroundColor: mine ? "#2563EB" : "#D1D5DB",
                      }}
                    />
                    {count > 1 && (
                      <View
                        style={{
                          width: 4,
                          height: 4,
                          borderRadius: 2,
                          backgroundColor: "#A78BFA",
                        }}
                      />
                    )}
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Selected Day Duties */}
      <ScrollView
        contentContainerStyle={{
          padding: 16,
          paddingBottom: insets.bottom + 24,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#2563EB"
          />
        }
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 14,
          }}
        >
          <View>
            <Text
              style={{
                fontSize: 17,
                fontWeight: "800",
                color: "#111827",
                letterSpacing: -0.3,
              }}
            >
              {isToday(selectedDay) ? "Today" : format(selectedDay, "EEEE")}
            </Text>
            <Text style={{ fontSize: 13, color: "#6B7280", fontWeight: "500" }}>
              {format(selectedDay, "MMMM d, yyyy")}
            </Text>
          </View>
          <View
            style={{
              backgroundColor:
                selectedDayDuties.length > 0 ? "#DBEAFE" : "#F3F4F6",
              borderRadius: 20,
              paddingHorizontal: 12,
              paddingVertical: 5,
            }}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: "700",
                color: selectedDayDuties.length > 0 ? "#2563EB" : "#9CA3AF",
              }}
            >
              {selectedDayDuties.length} shift
              {selectedDayDuties.length !== 1 ? "s" : ""}
            </Text>
          </View>
        </View>

        {selectedDayDuties.length > 0 ? (
          selectedDayDuties.map((duty) => (
            <ShiftCard
              key={duty.id}
              duty={duty}
              isMyDuty={duty.doctor_id === myDoctorId}
              onSwapPress={(d) => {
                setSelectedDuty(d);
                setSwapModal(true);
              }}
            />
          ))
        ) : (
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 16,
              padding: 36,
              alignItems: "center",
              borderWidth: 1,
              borderColor: "#E5E7EB",
              borderStyle: "dashed",
            }}
          >
            <Calendar
              size={28}
              color="#D1D5DB"
              strokeWidth={1.5}
              style={{ marginBottom: 8 }}
            />
            <Text style={{ fontSize: 14, fontWeight: "600", color: "#9CA3AF" }}>
              No shifts on this day
            </Text>
            <Text style={{ fontSize: 12, color: "#D1D5DB", marginTop: 4 }}>
              Check another date
            </Text>
          </View>
        )}

        {/* Legend */}
        <View
          style={{
            flexDirection: "row",
            gap: 16,
            marginTop: 16,
            justifyContent: "center",
          }}
        >
          {[
            { color: "#2563EB", label: "Day Shift (9AM–5PM)" },
            { color: "#7C3AED", label: "Night Shift (5PM–10AM)" },
          ].map((item) => (
            <View
              key={item.label}
              style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
            >
              <View
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: item.color,
                }}
              />
              <Text
                style={{ fontSize: 11, color: "#9CA3AF", fontWeight: "500" }}
              >
                {item.label}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Swap Modal */}
      <Modal visible={swapModal} transparent animationType="slide">
        <View
          style={{
            flex: 1,
            justifyContent: "flex-end",
            backgroundColor: "rgba(0,0,0,0.35)",
          }}
        >
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              padding: 24,
              paddingBottom: insets.bottom + 20,
            }}
          >
            <View
              style={{
                width: 36,
                height: 4,
                borderRadius: 2,
                backgroundColor: "#E5E7EB",
                alignSelf: "center",
                marginBottom: 20,
              }}
            />
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 20,
              }}
            >
              <Text
                style={{ fontSize: 18, fontWeight: "800", color: "#111827" }}
              >
                Request Swap
              </Text>
              <TouchableOpacity
                onPress={() => setSwapModal(false)}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: "#F3F4F6",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <X size={16} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {selectedDuty && (
              <View
                style={{
                  backgroundColor: "#EFF6FF",
                  borderRadius: 14,
                  padding: 12,
                  marginBottom: 20,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <Sun size={16} color="#2563EB" />
                <Text
                  style={{ fontSize: 13, color: "#1E40AF", fontWeight: "600" }}
                >
                  {format(parseISO(selectedDuty.duty_date), "EEEE, MMM d")} ·{" "}
                  {selectedDuty.shift_type} shift
                </Text>
              </View>
            )}

            <Text
              style={{
                fontSize: 12,
                fontWeight: "700",
                color: "#6B7280",
                letterSpacing: 0.5,
                marginBottom: 10,
              }}
            >
              SELECT DOCTOR TO SWAP WITH
            </Text>

            <ScrollView style={{ maxHeight: 220 }}>
              {Array.isArray(doctors)
                ? doctors
                    .filter((d) => d.id !== myDoctorId)
                    .map((d) => (
                      <TouchableOpacity
                        key={d.id}
                        onPress={() => setTargetDoctor(d.id)}
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: 14,
                          borderRadius: 14,
                          backgroundColor:
                            targetDoctor === d.id ? "#EFF6FF" : "#F9FAFB",
                          marginBottom: 8,
                          borderWidth: targetDoctor === d.id ? 1.5 : 1,
                          borderColor:
                            targetDoctor === d.id ? "#2563EB" : "#E5E7EB",
                        }}
                      >
                        <View
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            gap: 10,
                          }}
                        >
                          <View
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: 18,
                              backgroundColor:
                                targetDoctor === d.id ? "#DBEAFE" : "#E5E7EB",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Text
                              style={{
                                fontSize: 14,
                                fontWeight: "800",
                                color:
                                  targetDoctor === d.id ? "#2563EB" : "#6B7280",
                              }}
                            >
                              {d.name[0]}
                            </Text>
                          </View>
                          <View>
                            <Text
                              style={{
                                fontSize: 14,
                                fontWeight: "700",
                                color: "#111827",
                              }}
                            >
                              {d.name}
                            </Text>
                            <Text style={{ fontSize: 11, color: "#9CA3AF" }}>
                              {d.specialization || "Doctor"}
                            </Text>
                          </View>
                        </View>
                        {targetDoctor === d.id && (
                          <Check size={18} color="#2563EB" strokeWidth={2.5} />
                        )}
                      </TouchableOpacity>
                    ))
                : null}
            </ScrollView>

            <TouchableOpacity
              onPress={() =>
                swapMutation.mutate({
                  schedule_id: selectedDuty.id,
                  requester_id: myDoctorId,
                  target_doctor_id: targetDoctor,
                })
              }
              disabled={!targetDoctor || swapMutation.isPending}
              style={{
                marginTop: 16,
                backgroundColor: targetDoctor ? "#2563EB" : "#E5E7EB",
                borderRadius: 16,
                padding: 16,
                alignItems: "center",
                flexDirection: "row",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <ArrowRightLeft
                size={16}
                color={targetDoctor ? "#FFFFFF" : "#9CA3AF"}
                strokeWidth={2.5}
              />
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: "700",
                  color: targetDoctor ? "#FFFFFF" : "#9CA3AF",
                }}
              >
                {swapMutation.isPending ? "Sending..." : "Send Swap Request"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
