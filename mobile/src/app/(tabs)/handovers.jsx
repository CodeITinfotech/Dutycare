import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  RefreshControl,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useUser } from "@/utils/auth/useUser";
import { fetchWithAuth } from "@/utils/fetchWithAuth";
import { format, parseISO } from "date-fns";
import {
  ClipboardList,
  Plus,
  X,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  UserCheck,
} from "lucide-react-native";
import { StatusBar } from "expo-status-bar";
import KeyboardAvoidingAnimatedView from "@/components/KeyboardAvoidingAnimatedView";

const BASE =
  process.env.EXPO_PUBLIC_BASE_URL ||
  process.env.EXPO_PUBLIC_PROXY_BASE_URL ||
  "";

function fetchHandovers() {
  return fetchWithAuth(`${BASE}/api/handovers`).then((r) => r.json());
}
function fetchDoctorByEmail(email) {
  return fetchWithAuth(
    `${BASE}/api/doctors?email=${encodeURIComponent(email)}`,
  ).then((r) => r.json());
}

export default function HandoversScreen() {
  const insets = useSafeAreaInsets();
  const { data: user } = useUser();
  const qc = useQueryClient();

  const { data: doctor } = useQuery({
    queryKey: ["doctor", user?.email],
    queryFn: () => fetchDoctorByEmail(user?.email),
    enabled: !!user?.email,
  });

  const { data: handovers, refetch } = useQuery({
    queryKey: ["handovers"],
    queryFn: fetchHandovers,
  });

  const [showModal, setShowModal] = useState(false);
  const [details, setDetails] = useState("");
  const [tasks, setTasks] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState(null);

  const submitMutation = useMutation({
    mutationFn: (data) =>
      fetchWithAuth(`${BASE}/api/handovers`, {
        method: "POST",
        body: JSON.stringify(data),
      }).then((r) => {
        if (!r.ok) throw new Error("Failed to submit handover");
        return r.json();
      }),
    onSuccess: () => {
      setSuccess(true);
      setShowModal(false);
      setDetails("");
      setTasks("");
      qc.invalidateQueries(["handovers"]);
      setTimeout(() => setSuccess(false), 3000);
    },
    onError: (e) => setError(e.message),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleSubmit = () => {
    if (!details || !doctor?.id) return;
    setError(null);
    submitMutation.mutate({
      doctor_id: doctor.id,
      patient_details: details,
      pending_tasks: tasks,
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#F8FAFC" }}>
      <StatusBar style="dark" />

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
              Handovers
            </Text>
            <Text style={{ fontSize: 13, color: "#9CA3AF", marginTop: 2 }}>
              Patient status for incoming shifts
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => setShowModal(true)}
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

      {success && (
        <View
          style={{
            backgroundColor: "#D1FAE5",
            padding: 12,
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            paddingHorizontal: 20,
          }}
        >
          <CheckCircle2 size={16} color="#059669" />
          <Text style={{ fontSize: 13, fontWeight: "600", color: "#065F46" }}>
            Handover submitted successfully!
          </Text>
        </View>
      )}

      <ScrollView
        contentContainerStyle={{
          padding: 16,
          paddingBottom: insets.bottom + 24,
          gap: 10,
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
        <Text
          style={{
            fontSize: 16,
            fontWeight: "800",
            color: "#111827",
            letterSpacing: -0.3,
            marginBottom: 4,
          }}
        >
          Recent Handovers
          <Text style={{ fontSize: 13, fontWeight: "500", color: "#9CA3AF" }}>
            {" "}
            {handovers?.length || 0} records
          </Text>
        </Text>

        {(handovers || []).length > 0 ? (
          handovers.map((h) => {
            const isExpanded = expanded === h.id;
            return (
              <TouchableOpacity
                key={h.id}
                onPress={() => setExpanded(isExpanded ? null : h.id)}
                activeOpacity={0.8}
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: 16,
                  overflow: "hidden",
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.04,
                  shadowRadius: 6,
                  elevation: 2,
                }}
              >
                {/* Card Header */}
                <View
                  style={{
                    padding: 14,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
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
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: "800",
                        color: "#2563EB",
                      }}
                    >
                      {(h.doctor_name || "?")[0]}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: "700",
                        color: "#111827",
                      }}
                    >
                      {h.doctor_name}
                    </Text>
                    <Text style={{ fontSize: 12, color: "#9CA3AF" }}>
                      {format(parseISO(h.handover_date), "EEEE, MMM d")}
                    </Text>
                  </View>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    {h.pending_tasks && (
                      <View
                        style={{
                          backgroundColor: "#FEF3C7",
                          borderRadius: 8,
                          paddingHorizontal: 7,
                          paddingVertical: 3,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 10,
                            fontWeight: "700",
                            color: "#D97706",
                          }}
                        >
                          TASKS
                        </Text>
                      </View>
                    )}
                    <ChevronRight
                      size={14}
                      color="#D1D5DB"
                      style={{
                        transform: [{ rotate: isExpanded ? "90deg" : "0deg" }],
                      }}
                    />
                  </View>
                </View>

                {/* Patient details preview */}
                <View style={{ paddingHorizontal: 14, paddingBottom: 12 }}>
                  <Text
                    style={{ fontSize: 13, color: "#6B7280", lineHeight: 19 }}
                    numberOfLines={isExpanded ? undefined : 2}
                  >
                    {h.patient_details}
                  </Text>
                </View>

                {/* Expanded: Pending Tasks */}
                {isExpanded && h.pending_tasks && (
                  <View
                    style={{
                      backgroundColor: "#FFFBEB",
                      borderTopWidth: 1,
                      borderTopColor: "#FEF3C7",
                      padding: 14,
                    }}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 6,
                        marginBottom: 6,
                      }}
                    >
                      <AlertCircle
                        size={13}
                        color="#D97706"
                        strokeWidth={2.5}
                      />
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: "800",
                          color: "#D97706",
                          letterSpacing: 0.5,
                        }}
                      >
                        PENDING TASKS
                      </Text>
                    </View>
                    <Text
                      style={{ fontSize: 13, color: "#78350F", lineHeight: 20 }}
                    >
                      {h.pending_tasks}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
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
            <ClipboardList size={28} color="#D1D5DB" strokeWidth={1.5} />
            <Text
              style={{
                fontSize: 14,
                fontWeight: "600",
                color: "#9CA3AF",
                marginTop: 10,
              }}
            >
              No handovers yet
            </Text>
            <Text style={{ fontSize: 12, color: "#D1D5DB", marginTop: 4 }}>
              Tap + to add a patient handover
            </Text>
          </View>
        )}
      </ScrollView>

      {/* New Handover Modal */}
      <Modal visible={showModal} transparent animationType="slide">
        <KeyboardAvoidingAnimatedView style={{ flex: 1 }} behavior="padding">
          <View
            style={{
              flex: 1,
              justifyContent: "flex-end",
              backgroundColor: "rgba(0,0,0,0.4)",
            }}
          >
            <View
              style={{
                backgroundColor: "#FFFFFF",
                borderTopLeftRadius: 28,
                borderTopRightRadius: 28,
                paddingHorizontal: 20,
                paddingTop: 16,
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
                  marginBottom: 6,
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
                      width: 38,
                      height: 38,
                      borderRadius: 12,
                      backgroundColor: "#EFF6FF",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <ClipboardList size={18} color="#2563EB" strokeWidth={2} />
                  </View>
                  <Text
                    style={{
                      fontSize: 20,
                      fontWeight: "800",
                      color: "#111827",
                    }}
                  >
                    New Handover
                  </Text>
                </View>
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
              <Text
                style={{ fontSize: 12, color: "#9CA3AF", marginBottom: 20 }}
              >
                {format(new Date(), "EEEE, MMMM d, yyyy")}
              </Text>

              {/* Patient Details */}
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "700",
                  color: "#6B7280",
                  letterSpacing: 0.5,
                  marginBottom: 8,
                }}
              >
                PATIENT DETAILS *
              </Text>
              <TextInput
                value={details}
                onChangeText={setDetails}
                placeholder="Patient name, room number, diagnosis, vitals, medications..."
                placeholderTextColor="#D1D5DB"
                multiline
                numberOfLines={4}
                style={{
                  backgroundColor: "#F9FAFB",
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: details ? "#2563EB" : "#E5E7EB",
                  padding: 14,
                  fontSize: 14,
                  color: "#111827",
                  minHeight: 100,
                  textAlignVertical: "top",
                  marginBottom: 16,
                }}
              />

              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "700",
                  color: "#6B7280",
                  letterSpacing: 0.5,
                  marginBottom: 8,
                }}
              >
                PENDING TASKS
              </Text>
              <TextInput
                value={tasks}
                onChangeText={setTasks}
                placeholder="Blood tests, IV fluid change, call family..."
                placeholderTextColor="#D1D5DB"
                multiline
                numberOfLines={3}
                style={{
                  backgroundColor: "#F9FAFB",
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: tasks ? "#2563EB" : "#E5E7EB",
                  padding: 14,
                  fontSize: 14,
                  color: "#111827",
                  minHeight: 80,
                  textAlignVertical: "top",
                  marginBottom: 16,
                }}
              />

              {error && (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                    marginBottom: 12,
                  }}
                >
                  <AlertCircle size={14} color="#DC2626" />
                  <Text
                    style={{
                      fontSize: 12,
                      color: "#DC2626",
                      fontWeight: "600",
                    }}
                  >
                    {error}
                  </Text>
                </View>
              )}

              <TouchableOpacity
                onPress={handleSubmit}
                disabled={!details || submitMutation.isPending}
                style={{
                  backgroundColor: details ? "#2563EB" : "#E5E7EB",
                  borderRadius: 16,
                  padding: 16,
                  alignItems: "center",
                  flexDirection: "row",
                  justifyContent: "center",
                  gap: 8,
                }}
              >
                <UserCheck
                  size={18}
                  color={details ? "#FFFFFF" : "#9CA3AF"}
                  strokeWidth={2.5}
                />
                <Text
                  style={{
                    fontSize: 15,
                    fontWeight: "700",
                    color: details ? "#FFFFFF" : "#9CA3AF",
                  }}
                >
                  {submitMutation.isPending
                    ? "Submitting..."
                    : "Submit Handover"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingAnimatedView>
      </Modal>
    </View>
  );
}
