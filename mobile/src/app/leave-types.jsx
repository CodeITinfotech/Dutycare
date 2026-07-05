import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  ChevronLeft,
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  Leaf,
} from "lucide-react-native";
import { fetchWithAuth } from "@/utils/fetchWithAuth";

const BASE =
  process.env.EXPO_PUBLIC_BASE_URL ||
  process.env.EXPO_PUBLIC_PROXY_BASE_URL ||
  "";

const COLORS = [
  "#2563EB",
  "#DC2626",
  "#D97706",
  "#7C3AED",
  "#059669",
  "#0891B2",
  "#DB2777",
  "#EA580C",
];

const defaultForm = {
  name: "",
  total_balance: 12,
  monthly_accrual: 1,
  color: "#2563EB",
  no_clubbing_with: [],
};

function fetchLeaveTypes() {
  return fetch(`${BASE}/api/leave-types`).then((r) => r.json());
}

export default function LeaveTypesScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const qc = useQueryClient();

  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const { data: leaveTypes, isLoading } = useQuery({
    queryKey: ["leaveTypes"],
    queryFn: fetchLeaveTypes,
    select: (d) => (Array.isArray(d) ? d : []),
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const r = await fetchWithAuth(`${BASE}/api/leave-types`, {
        method: "POST",
        body: JSON.stringify(data),
      });
      const json = await r.json();
      if (!r.ok) throw new Error(json.error || "Failed to create");
      return json;
    },
    onSuccess: () => {
      qc.invalidateQueries(["leaveTypes"]);
      setShowForm(false);
      setForm(defaultForm);
      showToast("Leave type created!");
    },
    onError: (e) => showToast(e.message || "Failed to create", "error"),
  });

  const updateMutation = useMutation({
    mutationFn: async (data) => {
      const r = await fetchWithAuth(`${BASE}/api/leave-types`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
      const json = await r.json();
      if (!r.ok) throw new Error(json.error || "Failed to update");
      return json;
    },
    onSuccess: () => {
      qc.invalidateQueries(["leaveTypes"]);
      setShowForm(false);
      setEditItem(null);
      setForm(defaultForm);
      showToast("Leave type updated!");
    },
    onError: (e) => showToast(e.message || "Failed to update", "error"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const r = await fetchWithAuth(`${BASE}/api/leave-types?id=${id}`, {
        method: "DELETE",
      });
      const json = await r.json();
      if (!r.ok) throw new Error(json.error || "Failed to delete");
      return json;
    },
    onSuccess: () => {
      qc.invalidateQueries(["leaveTypes"]);
      showToast("Leave type deleted");
    },
    onError: (e) => showToast(e.message || "Failed to delete", "error"),
  });

  const openAdd = () => {
    setEditItem(null);
    setForm(defaultForm);
    setShowForm(true);
  };

  const openEdit = (lt) => {
    setEditItem(lt);
    setForm({
      name: lt.name,
      total_balance: parseFloat(lt.total_balance),
      monthly_accrual: parseFloat(lt.monthly_accrual),
      color: lt.color || "#2563EB",
      no_clubbing_with: Array.isArray(lt.no_clubbing_with)
        ? lt.no_clubbing_with
        : JSON.parse(lt.no_clubbing_with || "[]"),
    });
    setShowForm(true);
  };

  const handleDelete = (lt) => {
    Alert.alert(
      "Delete Leave Type",
      `Remove "${lt.name}"? This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteMutation.mutate(lt.id),
        },
      ],
    );
  };

  const handleSubmit = () => {
    if (!form.name.trim()) {
      showToast("Leave name is required", "error");
      return;
    }
    if (editItem) {
      updateMutation.mutate({ id: editItem.id, ...form });
    } else {
      createMutation.mutate(form);
    }
  };

  const toggleClubbingRule = (name) => {
    setForm((f) => ({
      ...f,
      no_clubbing_with: f.no_clubbing_with.includes(name)
        ? f.no_clubbing_with.filter((n) => n !== name)
        : [...f.no_clubbing_with, name],
    }));
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <View style={{ flex: 1, backgroundColor: "#F8FAFC" }}>
      <StatusBar style="dark" />

      {/* Toast */}
      {toast && (
        <View
          style={{
            position: "absolute",
            top: insets.top + 12,
            left: 16,
            right: 16,
            zIndex: 999,
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            backgroundColor: toast.type === "error" ? "#DC2626" : "#059669",
            borderRadius: 14,
            padding: 14,
          }}
        >
          {toast.type === "error" ? (
            <X size={16} color="#fff" />
          ) : (
            <Check size={16} color="#fff" />
          )}
          <Text
            style={{ color: "#fff", fontWeight: "700", fontSize: 13, flex: 1 }}
          >
            {toast.message}
          </Text>
        </View>
      )}

      {/* Header */}
      <View
        style={{
          backgroundColor: "#FFFFFF",
          paddingTop: insets.top + 4,
          paddingHorizontal: 20,
          paddingBottom: 16,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.04,
          shadowRadius: 6,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              backgroundColor: "#F3F4F6",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ChevronLeft size={18} color="#374151" />
          </TouchableOpacity>
          <View>
            <Text style={{ fontSize: 20, fontWeight: "800", color: "#111827" }}>
              Leave Categories
            </Text>
            <Text style={{ fontSize: 12, color: "#9CA3AF", marginTop: 1 }}>
              Configure types, balances & rules
            </Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={openAdd}
          style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            backgroundColor: "#2563EB",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Plus size={20} color="#FFFFFF" strokeWidth={2.5} />
        </TouchableOpacity>
      </View>

      {/* List */}
      <ScrollView
        contentContainerStyle={{
          padding: 16,
          paddingBottom: insets.bottom + 40,
          gap: 10,
        }}
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <ActivityIndicator
            size="large"
            color="#2563EB"
            style={{ marginTop: 40 }}
          />
        ) : (leaveTypes || []).length === 0 ? (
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
            <Leaf size={28} color="#D1D5DB" strokeWidth={1.5} />
            <Text
              style={{
                fontSize: 14,
                fontWeight: "600",
                color: "#9CA3AF",
                marginTop: 10,
              }}
            >
              No leave categories yet
            </Text>
            <Text style={{ fontSize: 12, color: "#D1D5DB", marginTop: 4 }}>
              Tap + to add your first category
            </Text>
          </View>
        ) : (
          (leaveTypes || []).map((lt) => {
            const clubbing = Array.isArray(lt.no_clubbing_with)
              ? lt.no_clubbing_with
              : JSON.parse(lt.no_clubbing_with || "[]");
            return (
              <View
                key={lt.id}
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: 16,
                  padding: 14,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 12,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.04,
                  shadowRadius: 4,
                  elevation: 1,
                }}
              >
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    backgroundColor: `${lt.color || "#2563EB"}20`,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <View
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: 8,
                      backgroundColor: lt.color || "#2563EB",
                    }}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: "700",
                      color: "#111827",
                    }}
                  >
                    {lt.name}
                  </Text>
                  <Text
                    style={{ fontSize: 12, color: "#6B7280", marginTop: 2 }}
                  >
                    {parseFloat(lt.total_balance)} days
                    {parseFloat(lt.monthly_accrual) > 0
                      ? ` · +${lt.monthly_accrual}/mo`
                      : ""}
                    {clubbing.length > 0
                      ? ` · ⚠ No club: ${clubbing.join(", ")}`
                      : ""}
                  </Text>
                </View>
                <View style={{ flexDirection: "row", gap: 8 }}>
                  <TouchableOpacity
                    onPress={() => openEdit(lt)}
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 10,
                      backgroundColor: "#F3F4F6",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Pencil size={14} color="#6B7280" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleDelete(lt)}
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 10,
                      backgroundColor: "#FEF2F2",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Trash2 size={14} color="#DC2626" />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Add / Edit Modal */}
      <Modal visible={showForm} transparent animationType="slide">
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
              maxHeight: "90%",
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
                marginBottom: 20,
              }}
            >
              <Text
                style={{ fontSize: 18, fontWeight: "800", color: "#111827" }}
              >
                {editItem ? "Edit Leave Type" : "New Leave Type"}
              </Text>
              <TouchableOpacity
                onPress={() => setShowForm(false)}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: "#F3F4F6",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <X size={15} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Name */}
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "700",
                  color: "#6B7280",
                  letterSpacing: 0.5,
                  marginBottom: 8,
                }}
              >
                LEAVE NAME *
              </Text>
              <TextInput
                value={form.name}
                onChangeText={(v) => setForm((f) => ({ ...f, name: v }))}
                placeholder="e.g. Privilege Leave"
                placeholderTextColor="#D1D5DB"
                style={{
                  backgroundColor: "#F9FAFB",
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                  padding: 14,
                  fontSize: 14,
                  color: "#111827",
                  marginBottom: 16,
                }}
              />

              {/* Balance & Accrual */}
              <View style={{ flexDirection: "row", gap: 10, marginBottom: 16 }}>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: "700",
                      color: "#6B7280",
                      letterSpacing: 0.5,
                      marginBottom: 8,
                    }}
                  >
                    TOTAL BALANCE (days)
                  </Text>
                  <TextInput
                    value={String(form.total_balance)}
                    onChangeText={(v) =>
                      setForm((f) => ({
                        ...f,
                        total_balance: parseFloat(v) || 0,
                      }))
                    }
                    keyboardType="decimal-pad"
                    style={{
                      backgroundColor: "#F9FAFB",
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: "#E5E7EB",
                      padding: 14,
                      fontSize: 14,
                      color: "#111827",
                    }}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: "700",
                      color: "#6B7280",
                      letterSpacing: 0.5,
                      marginBottom: 8,
                    }}
                  >
                    MONTHLY ACCRUAL
                  </Text>
                  <TextInput
                    value={String(form.monthly_accrual)}
                    onChangeText={(v) =>
                      setForm((f) => ({
                        ...f,
                        monthly_accrual: parseFloat(v) || 0,
                      }))
                    }
                    keyboardType="decimal-pad"
                    style={{
                      backgroundColor: "#F9FAFB",
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: "#E5E7EB",
                      padding: 14,
                      fontSize: 14,
                      color: "#111827",
                    }}
                  />
                </View>
              </View>

              {/* Color */}
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "700",
                  color: "#6B7280",
                  letterSpacing: 0.5,
                  marginBottom: 10,
                }}
              >
                COLOR
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  gap: 12,
                  flexWrap: "wrap",
                  marginBottom: 16,
                }}
              >
                {COLORS.map((c) => (
                  <TouchableOpacity
                    key={c}
                    onPress={() => setForm((f) => ({ ...f, color: c }))}
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 18,
                      backgroundColor: c,
                      borderWidth: form.color === c ? 3 : 0,
                      borderColor: "#111827",
                      transform: [{ scale: form.color === c ? 1.15 : 1 }],
                    }}
                  />
                ))}
              </View>

              {/* Clubbing Rules */}
              {(leaveTypes || []).filter(
                (lt) => !editItem || lt.id !== editItem.id,
              ).length > 0 && (
                <>
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: "700",
                      color: "#6B7280",
                      letterSpacing: 0.5,
                      marginBottom: 10,
                    }}
                  >
                    CANNOT COMBINE WITH (Clubbing Rules)
                  </Text>
                  <View
                    style={{
                      flexDirection: "row",
                      flexWrap: "wrap",
                      gap: 8,
                      marginBottom: 20,
                    }}
                  >
                    {(leaveTypes || [])
                      .filter((lt) => !editItem || lt.id !== editItem.id)
                      .map((lt) => {
                        const checked = form.no_clubbing_with.includes(lt.name);
                        return (
                          <TouchableOpacity
                            key={lt.id}
                            onPress={() => toggleClubbingRule(lt.name)}
                            style={{
                              paddingHorizontal: 12,
                              paddingVertical: 8,
                              borderRadius: 20,
                              backgroundColor: checked
                                ? lt.color || "#2563EB"
                                : "#F3F4F6",
                            }}
                          >
                            <Text
                              style={{
                                fontSize: 12,
                                fontWeight: "700",
                                color: checked ? "#FFFFFF" : "#6B7280",
                              }}
                            >
                              {lt.name}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                  </View>
                </>
              )}

              {/* Actions */}
              <View style={{ flexDirection: "row", gap: 10 }}>
                <TouchableOpacity
                  onPress={() => setShowForm(false)}
                  style={{
                    flex: 1,
                    borderWidth: 1,
                    borderColor: "#E5E7EB",
                    borderRadius: 14,
                    padding: 15,
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: "700",
                      color: "#6B7280",
                    }}
                  >
                    Cancel
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleSubmit}
                  disabled={isSaving}
                  style={{
                    flex: 1,
                    backgroundColor: isSaving ? "#93C5FD" : "#2563EB",
                    borderRadius: 14,
                    padding: 15,
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: "700",
                      color: "#FFFFFF",
                    }}
                  >
                    {isSaving
                      ? "Saving…"
                      : editItem
                        ? "Save Changes"
                        : "Create"}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}
