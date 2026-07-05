import { useState, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  RefreshControl,
  Keyboard,
  TouchableWithoutFeedback,
  Animated,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useUser } from "@/utils/auth/useUser";
import { useRouter } from "expo-router";
import { fetchWithAuth } from "@/utils/fetchWithAuth";
import {
  format,
  parseISO,
  differenceInDays,
  isAfter,
  isBefore,
} from "date-fns";
import {
  CalendarDays,
  Plus,
  X,
  CheckCircle2,
  Clock,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Wallet,
  Settings,
} from "lucide-react-native";
import { StatusBar } from "expo-status-bar";
import KeyboardAvoidingAnimatedView from "@/components/KeyboardAvoidingAnimatedView";
import { Toast } from "@/components/Toast";

const BASE =
  process.env.EXPO_PUBLIC_BASE_URL ||
  process.env.EXPO_PUBLIC_PROXY_BASE_URL ||
  "";

function fetchDoctorByEmail(email) {
  return fetchWithAuth(
    `${BASE}/api/doctors?email=${encodeURIComponent(email)}`,
  ).then((r) => r.json());
}
function fetchLeaves(doctorId) {
  return fetchWithAuth(`${BASE}/api/leave-plans?doctorId=${doctorId}`).then(
    (r) => r.json(),
  );
}
function fetchLeaveTypes() {
  return fetchWithAuth(`${BASE}/api/leave-types`).then((r) => r.json());
}
function fetchLeaveBalances(doctorId) {
  return fetchWithAuth(`${BASE}/api/leave-balances?doctorId=${doctorId}`).then(
    (r) => r.json(),
  );
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function MiniCalendar({ selectedStart, selectedEnd, onDayPress }) {
  const [viewMonth, setViewMonth] = useState(new Date());
  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(new Date(year, month, i));

  const isSelected = (d) => {
    if (!d) return false;
    const ds = d.toDateString();
    if (selectedStart && ds === selectedStart.toDateString()) return true;
    if (selectedEnd && ds === selectedEnd.toDateString()) return true;
    return false;
  };
  const isInRange = (d) =>
    d &&
    selectedStart &&
    selectedEnd &&
    isAfter(d, selectedStart) &&
    isBefore(d, selectedEnd);
  const isToday = (d) => d && d.toDateString() === new Date().toDateString();

  return (
    <View>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 14,
        }}
      >
        <TouchableOpacity
          onPress={() => setViewMonth(new Date(year, month - 1, 1))}
          style={{ padding: 6, borderRadius: 10, backgroundColor: "#F3F4F6" }}
        >
          <ChevronLeft size={16} color="#374151" />
        </TouchableOpacity>
        <Text style={{ fontSize: 15, fontWeight: "800", color: "#111827" }}>
          {MONTHS[month]} {year}
        </Text>
        <TouchableOpacity
          onPress={() => setViewMonth(new Date(year, month + 1, 1))}
          style={{ padding: 6, borderRadius: 10, backgroundColor: "#F3F4F6" }}
        >
          <ChevronRight size={16} color="#374151" />
        </TouchableOpacity>
      </View>
      <View style={{ flexDirection: "row", marginBottom: 6 }}>
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <View key={i} style={{ flex: 1, alignItems: "center" }}>
            <Text style={{ fontSize: 11, fontWeight: "700", color: "#9CA3AF" }}>
              {d}
            </Text>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
        {days.map((day, idx) => {
          const sel = isSelected(day);
          const inRange = isInRange(day);
          const today = isToday(day);
          return (
            <TouchableOpacity
              key={idx}
              onPress={() => day && onDayPress(day)}
              style={{
                width: `${100 / 7}%`,
                alignItems: "center",
                paddingVertical: 3,
              }}
              disabled={!day}
            >
              <View
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 11,
                  backgroundColor: sel
                    ? "#2563EB"
                    : inRange
                      ? "#DBEAFE"
                      : today
                        ? "#EFF6FF"
                        : "transparent",
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: today && !sel ? 1.5 : 0,
                  borderColor: "#93C5FD",
                }}
              >
                {day && (
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: sel ? "800" : today ? "700" : "500",
                      color: sel
                        ? "#FFFFFF"
                        : inRange
                          ? "#1D4ED8"
                          : today
                            ? "#2563EB"
                            : "#374151",
                    }}
                  >
                    {day.getDate()}
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

function StatusBadge({ status }) {
  const configs = {
    approved: {
      bg: "#D1FAE5",
      color: "#059669",
      label: "Approved",
      Icon: CheckCircle2,
    },
    rejected: {
      bg: "#FEE2E2",
      color: "#DC2626",
      label: "Rejected",
      Icon: XCircle,
    },
    pending: { bg: "#FEF3C7", color: "#D97706", label: "Pending", Icon: Clock },
  };
  const cfg = configs[status] || configs.pending;
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        backgroundColor: cfg.bg,
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 4,
      }}
    >
      <cfg.Icon size={11} color={cfg.color} strokeWidth={2.5} />
      <Text style={{ fontSize: 11, fontWeight: "700", color: cfg.color }}>
        {cfg.label}
      </Text>
    </View>
  );
}

export default function LeavesScreen() {
  const insets = useSafeAreaInsets();
  const { data: user } = useUser();
  const qc = useQueryClient();
  const router = useRouter();

  const [toast, setToast] = useState({
    visible: false,
    message: "",
    type: "success",
  });
  const showToast = (message, type = "success") =>
    setToast({ visible: true, message, type });

  const { data: doctor } = useQuery({
    queryKey: ["doctor", user?.email],
    queryFn: () => fetchDoctorByEmail(user?.email),
    enabled: !!user?.email,
  });

  const { data: leaves, refetch } = useQuery({
    queryKey: ["leaves", doctor?.id],
    queryFn: () => fetchLeaves(doctor?.id),
    enabled: !!doctor?.id,
    select: (d) => (Array.isArray(d) ? d : []),
  });

  const { data: leaveTypes } = useQuery({
    queryKey: ["leaveTypes"],
    queryFn: fetchLeaveTypes,
    enabled: !!user,
    select: (d) => (Array.isArray(d) ? d : []),
  });

  const { data: leaveBalances, refetch: refetchBalances } = useQuery({
    queryKey: ["leaveBalances", doctor?.id],
    queryFn: () => fetchLeaveBalances(doctor?.id),
    enabled: !!doctor?.id,
    select: (d) => (Array.isArray(d) ? d : []),
  });

  const [showModal, setShowModal] = useState(false);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [pickingEnd, setPickingEnd] = useState(false);
  const [notes, setNotes] = useState("");
  const [selectedLeaveTypeId, setSelectedLeaveTypeId] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const openModal = () => {
    setShowModal(true);
    setPickingEnd(false);
    setStartDate(null);
    setEndDate(null);
    setNotes("");
    setSelectedLeaveTypeId(null);
  };

  const submitMutation = useMutation({
    mutationFn: (data) =>
      fetchWithAuth(`${BASE}/api/leave-plans`, {
        method: "POST",
        body: JSON.stringify(data),
      }).then(async (r) => {
        const json = await r.json();
        if (!r.ok)
          throw {
            message: json.error || "Failed to submit leave",
            status: r.status,
          };
        return json;
      }),
    onSuccess: () => {
      setShowModal(false);
      qc.invalidateQueries(["leaves"]);
      qc.invalidateQueries(["leaveBalances"]);
      showToast("Leave request submitted successfully!", "success");
    },
    onError: (e) => {
      showToast(e.message || "Failed to submit leave request", "error");
    },
  });

  const handleDayPress = (day) => {
    if (!startDate || !pickingEnd) {
      setStartDate(day);
      setEndDate(day);
      setPickingEnd(true);
    } else {
      if (day < startDate) {
        setStartDate(day);
        setEndDate(day);
      } else {
        setEndDate(day);
        setPickingEnd(false);
      }
    }
  };

  const numDays =
    startDate && endDate ? differenceInDays(endDate, startDate) + 1 : 0;

  const selectedBalance = leaveBalances?.find(
    (b) => b.leave_type_id === selectedLeaveTypeId,
  );
  const hasEnoughBalance =
    !selectedLeaveTypeId ||
    (selectedBalance && parseFloat(selectedBalance.balance) >= numDays);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetch(), refetchBalances()]);
    setRefreshing(false);
  };

  const handleSubmit = () => {
    if (!startDate || !endDate || !doctor?.id) return;
    if (!selectedLeaveTypeId) {
      showToast("Please select a leave category", "warning");
      return;
    }
    submitMutation.mutate({
      doctor_id: doctor.id,
      start_date: format(startDate, "yyyy-MM-dd"),
      end_date: format(endDate, "yyyy-MM-dd"),
      notes,
      leave_type_id: selectedLeaveTypeId,
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#F8FAFC" }}>
      <StatusBar style="dark" />
      <Toast
        message={toast.message}
        type={toast.type}
        visible={toast.visible}
        onHide={() => setToast((t) => ({ ...t, visible: false }))}
      />

      {/* Header */}
      <View
        style={{
          backgroundColor: "#FFFFFF",
          paddingTop: insets.top + 4,
          paddingHorizontal: 20,
          paddingBottom: 16,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.04,
          shadowRadius: 6,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View>
            <Text
              style={{
                fontSize: 24,
                fontWeight: "800",
                color: "#111827",
                letterSpacing: -0.5,
              }}
            >
              Leave Plans
            </Text>
            <Text style={{ fontSize: 13, color: "#9CA3AF", marginTop: 2 }}>
              Manage your time off requests
            </Text>
          </View>
          <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
            <TouchableOpacity
              onPress={() => router.push("/leave-types")}
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                backgroundColor: "#F3F4F6",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Settings size={20} color="#6B7280" strokeWidth={2} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={openModal}
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                backgroundColor: "#2563EB",
                alignItems: "center",
                justifyContent: "center",
                shadowColor: "#2563EB",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
              }}
            >
              <Plus size={22} color="#FFFFFF" strokeWidth={2.5} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: 16,
          paddingBottom: insets.bottom + 24,
          gap: 12,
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
        {/* Stats Row */}
        <View style={{ flexDirection: "row", gap: 10 }}>
          {[
            {
              label: "Total",
              value: leaves?.length || 0,
              color: "#2563EB",
              bg: "#EFF6FF",
            },
            {
              label: "Approved",
              value: (leaves || []).filter((l) => l.status === "approved")
                .length,
              color: "#059669",
              bg: "#D1FAE5",
            },
            {
              label: "Pending",
              value: (leaves || []).filter((l) => l.status === "pending")
                .length,
              color: "#D97706",
              bg: "#FEF3C7",
            },
          ].map((stat) => (
            <View
              key={stat.label}
              style={{
                flex: 1,
                backgroundColor: stat.bg,
                borderRadius: 14,
                padding: 14,
              }}
            >
              <Text
                style={{ fontSize: 22, fontWeight: "900", color: stat.color }}
              >
                {stat.value}
              </Text>
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "600",
                  color: stat.color,
                  opacity: 0.7,
                }}
              >
                {stat.label}
              </Text>
            </View>
          ))}
        </View>

        {/* Leave Balances */}
        {(leaveBalances || []).length > 0 && (
          <>
            <Text
              style={{
                fontSize: 16,
                fontWeight: "800",
                color: "#111827",
                letterSpacing: -0.3,
                marginTop: 4,
              }}
            >
              Leave Balances
            </Text>
            <View style={{ gap: 8 }}>
              {leaveBalances.map((bal) => {
                const pct = Math.min(
                  100,
                  (parseFloat(bal.balance) / parseFloat(bal.max_balance)) * 100,
                );
                return (
                  <View
                    key={bal.id}
                    style={{
                      backgroundColor: "#FFFFFF",
                      borderRadius: 14,
                      padding: 14,
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 1 },
                      shadowOpacity: 0.04,
                      shadowRadius: 4,
                      elevation: 1,
                    }}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: 8,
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
                            width: 10,
                            height: 10,
                            borderRadius: 5,
                            backgroundColor: bal.color || "#2563EB",
                          }}
                        />
                        <Text
                          style={{
                            fontSize: 13,
                            fontWeight: "700",
                            color: "#111827",
                          }}
                        >
                          {bal.name}
                        </Text>
                      </View>
                      <Text
                        style={{
                          fontSize: 13,
                          fontWeight: "800",
                          color:
                            parseFloat(bal.balance) > 0 ? "#111827" : "#DC2626",
                        }}
                      >
                        {parseFloat(bal.balance).toFixed(1)}{" "}
                        <Text
                          style={{
                            fontSize: 11,
                            color: "#9CA3AF",
                            fontWeight: "500",
                          }}
                        >
                          / {parseFloat(bal.max_balance).toFixed(0)} days
                        </Text>
                      </Text>
                    </View>
                    <View
                      style={{
                        height: 5,
                        backgroundColor: "#F3F4F6",
                        borderRadius: 3,
                        overflow: "hidden",
                      }}
                    >
                      <View
                        style={{
                          height: 5,
                          width: `${pct}%`,
                          backgroundColor: bal.color || "#2563EB",
                          borderRadius: 3,
                        }}
                      />
                    </View>
                  </View>
                );
              })}
            </View>
          </>
        )}

        {/* Leave History */}
        <Text
          style={{
            fontSize: 16,
            fontWeight: "800",
            color: "#111827",
            letterSpacing: -0.3,
            marginTop: 4,
          }}
        >
          History
        </Text>

        {(leaves || []).length > 0 ? (
          leaves.map((leave) => {
            const start = parseISO(leave.start_date);
            const end = parseISO(leave.end_date);
            const days = differenceInDays(end, start) + 1;
            return (
              <View
                key={leave.id}
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: 16,
                  padding: 14,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 12,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.04,
                  shadowRadius: 6,
                  elevation: 2,
                }}
              >
                <View
                  style={{
                    width: 50,
                    height: 50,
                    borderRadius: 14,
                    backgroundColor: leave.leave_type_color
                      ? `${leave.leave_type_color}20`
                      : "#F0F9FF",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 9,
                      fontWeight: "800",
                      color: leave.leave_type_color || "#0369A1",
                    }}
                  >
                    {format(start, "MMM").toUpperCase()}
                  </Text>
                  <Text
                    style={{
                      fontSize: 20,
                      fontWeight: "900",
                      color: leave.leave_type_color || "#0369A1",
                      lineHeight: 24,
                    }}
                  >
                    {format(start, "d")}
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
                    {format(start, "MMM d")} → {format(end, "MMM d, yyyy")}
                  </Text>
                  <Text style={{ fontSize: 12, color: "#9CA3AF" }}>
                    {days} day{days !== 1 ? "s" : ""}
                    {leave.leave_type_name ? ` · ${leave.leave_type_name}` : ""}
                    {leave.notes ? ` · ${leave.notes}` : ""}
                  </Text>
                </View>
                <StatusBadge status={leave.status} />
              </View>
            );
          })
        ) : (
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 16,
              padding: 40,
              alignItems: "center",
              borderWidth: 1,
              borderColor: "#E5E7EB",
              borderStyle: "dashed",
            }}
          >
            <CalendarDays size={28} color="#D1D5DB" strokeWidth={1.5} />
            <Text
              style={{
                fontSize: 14,
                fontWeight: "600",
                color: "#9CA3AF",
                marginTop: 10,
              }}
            >
              No leave requests yet
            </Text>
            <Text style={{ fontSize: 12, color: "#D1D5DB", marginTop: 4 }}>
              Tap + to submit your first request
            </Text>
          </View>
        )}
      </ScrollView>

      {/* New Leave Modal */}
      <Modal visible={showModal} transparent animationType="slide">
        <KeyboardAvoidingAnimatedView style={{ flex: 1 }} behavior="padding">
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View
              style={{
                flex: 1,
                justifyContent: "flex-end",
                backgroundColor: "rgba(0,0,0,0.4)",
              }}
            >
              <TouchableWithoutFeedback onPress={() => {}}>
                <View
                  style={{
                    backgroundColor: "#FFFFFF",
                    borderTopLeftRadius: 28,
                    borderTopRightRadius: 28,
                    paddingHorizontal: 20,
                    paddingTop: 16,
                    paddingBottom: insets.bottom + 20,
                    maxHeight: "92%",
                  }}
                >
                  {/* Handle */}
                  <View
                    style={{
                      width: 36,
                      height: 4,
                      borderRadius: 2,
                      backgroundColor: "#E5E7EB",
                      alignSelf: "center",
                      marginBottom: 16,
                    }}
                  />

                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 16,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 20,
                        fontWeight: "800",
                        color: "#111827",
                      }}
                    >
                      New Leave Request
                    </Text>
                    <TouchableOpacity
                      onPress={() => setShowModal(false)}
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

                  <ScrollView
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                  >
                    {/* Leave Type Selector */}
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: "700",
                        color: "#6B7280",
                        letterSpacing: 0.5,
                        marginBottom: 10,
                      }}
                    >
                      LEAVE CATEGORY *
                    </Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      style={{ marginBottom: 16, flexGrow: 0 }}
                    >
                      <View
                        style={{
                          flexDirection: "row",
                          gap: 8,
                          paddingRight: 8,
                        }}
                      >
                        {(leaveTypes || []).map((lt) => {
                          const bal = leaveBalances?.find(
                            (b) => b.leave_type_id === lt.id,
                          );
                          const isSelected = selectedLeaveTypeId === lt.id;
                          return (
                            <TouchableOpacity
                              key={lt.id}
                              onPress={() => setSelectedLeaveTypeId(lt.id)}
                              style={{
                                borderRadius: 14,
                                borderWidth: 2,
                                borderColor: isSelected
                                  ? lt.color || "#2563EB"
                                  : "#E5E7EB",
                                backgroundColor: isSelected
                                  ? `${lt.color || "#2563EB"}15`
                                  : "#F9FAFB",
                                padding: 12,
                                minWidth: 120,
                                alignItems: "center",
                                gap: 4,
                              }}
                            >
                              <View
                                style={{
                                  width: 8,
                                  height: 8,
                                  borderRadius: 4,
                                  backgroundColor: lt.color || "#2563EB",
                                }}
                              />
                              <Text
                                style={{
                                  fontSize: 12,
                                  fontWeight: "700",
                                  color: isSelected
                                    ? lt.color || "#2563EB"
                                    : "#374151",
                                  textAlign: "center",
                                }}
                              >
                                {lt.name}
                              </Text>
                              {bal && (
                                <Text
                                  style={{
                                    fontSize: 11,
                                    fontWeight: "600",
                                    color:
                                      parseFloat(bal.balance) > 0
                                        ? "#6B7280"
                                        : "#DC2626",
                                  }}
                                >
                                  {parseFloat(bal.balance).toFixed(1)} days left
                                </Text>
                              )}
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </ScrollView>

                    {/* Date Hint */}
                    <View
                      style={{
                        backgroundColor: "#F0F9FF",
                        borderRadius: 12,
                        padding: 10,
                        marginBottom: 14,
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <CalendarDays size={14} color="#0369A1" />
                      <Text
                        style={{
                          fontSize: 12,
                          color: "#0369A1",
                          fontWeight: "600",
                          flex: 1,
                        }}
                      >
                        {!startDate
                          ? "Tap a day to select leave date"
                          : numDays === 1
                            ? `${format(startDate, "MMM d")} selected — tap another day to extend`
                            : `${numDays} days selected`}
                      </Text>
                    </View>

                    {/* Calendar */}
                    <MiniCalendar
                      selectedStart={startDate}
                      selectedEnd={endDate}
                      onDayPress={handleDayPress}
                    />

                    {/* Date Range Display */}
                    {startDate && (
                      <View
                        style={{ flexDirection: "row", gap: 10, marginTop: 14 }}
                      >
                        <View
                          style={{
                            flex: 1,
                            backgroundColor: "#EFF6FF",
                            borderRadius: 12,
                            padding: 12,
                          }}
                        >
                          <Text
                            style={{
                              fontSize: 10,
                              fontWeight: "700",
                              color: "#3B82F6",
                              letterSpacing: 0.5,
                            }}
                          >
                            START DATE
                          </Text>
                          <Text
                            style={{
                              fontSize: 14,
                              fontWeight: "800",
                              color: "#1E40AF",
                              marginTop: 2,
                            }}
                          >
                            {format(startDate, "MMM d, yyyy")}
                          </Text>
                        </View>
                        {endDate && (
                          <View
                            style={{
                              flex: 1,
                              backgroundColor: "#EFF6FF",
                              borderRadius: 12,
                              padding: 12,
                            }}
                          >
                            <Text
                              style={{
                                fontSize: 10,
                                fontWeight: "700",
                                color: "#3B82F6",
                                letterSpacing: 0.5,
                              }}
                            >
                              END DATE
                            </Text>
                            <Text
                              style={{
                                fontSize: 14,
                                fontWeight: "800",
                                color: "#1E40AF",
                                marginTop: 2,
                              }}
                            >
                              {format(endDate, "MMM d, yyyy")}
                            </Text>
                          </View>
                        )}
                      </View>
                    )}

                    {/* Balance Warning */}
                    {selectedLeaveTypeId &&
                      numDays > 0 &&
                      !hasEnoughBalance && (
                        <View
                          style={{
                            backgroundColor: "#FEE2E2",
                            borderRadius: 12,
                            padding: 12,
                            marginTop: 12,
                            flexDirection: "row",
                            alignItems: "center",
                            gap: 8,
                          }}
                        >
                          <Wallet size={14} color="#DC2626" />
                          <Text
                            style={{
                              flex: 1,
                              fontSize: 12,
                              fontWeight: "600",
                              color: "#991B1B",
                            }}
                          >
                            Insufficient balance. Available:{" "}
                            {parseFloat(selectedBalance?.balance || 0).toFixed(
                              1,
                            )}{" "}
                            days, Required: {numDays} days.
                          </Text>
                        </View>
                      )}

                    {/* Notes */}
                    <View style={{ marginTop: 16 }}>
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: "700",
                          color: "#9CA3AF",
                          letterSpacing: 0.5,
                          marginBottom: 8,
                        }}
                      >
                        REASON (OPTIONAL)
                      </Text>
                      <TextInput
                        value={notes}
                        onChangeText={setNotes}
                        placeholder="Family event, medical appointment..."
                        placeholderTextColor="#D1D5DB"
                        multiline
                        numberOfLines={2}
                        returnKeyType="done"
                        blurOnSubmit
                        onSubmitEditing={Keyboard.dismiss}
                        style={{
                          backgroundColor: "#F9FAFB",
                          borderRadius: 14,
                          borderWidth: 1,
                          borderColor: "#E5E7EB",
                          padding: 14,
                          fontSize: 14,
                          color: "#111827",
                          minHeight: 60,
                          textAlignVertical: "top",
                        }}
                      />
                    </View>

                    <TouchableOpacity
                      onPress={handleSubmit}
                      disabled={
                        !startDate ||
                        !endDate ||
                        !selectedLeaveTypeId ||
                        !hasEnoughBalance ||
                        submitMutation.isPending
                      }
                      style={{
                        marginTop: 20,
                        marginBottom: 8,
                        backgroundColor:
                          startDate &&
                          endDate &&
                          selectedLeaveTypeId &&
                          hasEnoughBalance
                            ? "#2563EB"
                            : "#E5E7EB",
                        borderRadius: 16,
                        padding: 16,
                        alignItems: "center",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 15,
                          fontWeight: "700",
                          color:
                            startDate &&
                            endDate &&
                            selectedLeaveTypeId &&
                            hasEnoughBalance
                              ? "#FFFFFF"
                              : "#9CA3AF",
                        }}
                      >
                        {submitMutation.isPending
                          ? "Submitting..."
                          : numDays > 0
                            ? `Submit ${numDays}-Day Leave`
                            : "Submit Leave Request"}
                      </Text>
                    </TouchableOpacity>
                  </ScrollView>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingAnimatedView>
      </Modal>
    </View>
  );
}
