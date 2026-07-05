"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useUser } from "@/utils/useUser";
import { useCurrentDoctor } from "@/utils/hooks";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  ChevronLeft,
  Leaf,
  Wallet,
  Users,
  Tag,
} from "lucide-react";
import AppLayout from "@/components/AppLayout";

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

function fetchLeaveTypes() {
  return fetch("/api/leave-types").then((r) => r.json());
}
function fetchAllDoctors() {
  return fetch("/api/doctors").then((r) => r.json());
}
function fetchAllBalances() {
  // fetch balances for every doctor individually — we'll aggregate client-side
  // But we need all doctors first; this function fetches doctors only.
  return fetch("/api/doctors").then((r) => r.json());
}

const defaultForm = {
  name: "",
  total_balance: 12,
  monthly_accrual: 1,
  color: "#2563EB",
  no_clubbing_with: [],
};

export default function ManageLeavesPage() {
  const { data: user } = useUser();
  const { data: doctor } = useCurrentDoctor(user?.email);
  const qc = useQueryClient();

  const [activeTab, setActiveTab] = useState("types"); // 'types' | 'balances'
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const { data: leaveTypes, isLoading } = useQuery({
    queryKey: ["leaveTypes"],
    queryFn: fetchLeaveTypes,
    select: (d) => (Array.isArray(d) ? d : []),
  });

  const { data: doctors, isLoading: doctorsLoading } = useQuery({
    queryKey: ["doctors-all"],
    queryFn: fetchAllDoctors,
    select: (d) => (Array.isArray(d) ? d : []),
    enabled: activeTab === "balances",
  });

  // For balances tab: fetch each doctor's balances
  const { data: allBalances } = useQuery({
    queryKey: ["all-leave-balances", doctors?.map((d) => d.id).join(",")],
    queryFn: async () => {
      if (!doctors?.length) return {};
      const results = await Promise.all(
        doctors.map((d) =>
          fetch(`/api/leave-balances?doctorId=${d.id}`).then((r) => r.json()),
        ),
      );
      const map = {};
      doctors.forEach((d, i) => {
        map[d.id] = Array.isArray(results[i]) ? results[i] : [];
      });
      return map;
    },
    enabled: !!(
      activeTab === "balances" &&
      doctors?.length &&
      leaveTypes?.length
    ),
  });

  const updateBalanceMutation = useMutation({
    mutationFn: async ({ doctor_id, leave_type_id, balance }) => {
      const r = await fetch("/api/leave-balances", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ doctor_id, leave_type_id, balance }),
      });
      const json = await r.json();
      if (!r.ok) throw new Error(json.error || "Failed to update");
      return json;
    },
    onSuccess: () => {
      qc.invalidateQueries(["all-leave-balances"]);
      showToast("Balance updated!");
    },
    onError: (e) => showToast(e.message || "Failed to update balance", "error"),
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const r = await fetch("/api/leave-types", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await r.json();
      if (!r.ok) throw new Error(json.error || "Failed to create leave type");
      return json;
    },
    onSuccess: () => {
      qc.invalidateQueries(["leaveTypes"]);
      setShowForm(false);
      setForm(defaultForm);
      showToast("Leave type created successfully!");
    },
    onError: (e) =>
      showToast(e.message || "Failed to create leave type", "error"),
  });

  const updateMutation = useMutation({
    mutationFn: async (data) => {
      const r = await fetch("/api/leave-types", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await r.json();
      if (!r.ok) throw new Error(json.error || "Failed to update leave type");
      return json;
    },
    onSuccess: () => {
      qc.invalidateQueries(["leaveTypes"]);
      setShowForm(false);
      setEditItem(null);
      setForm(defaultForm);
      showToast("Leave type updated successfully!");
    },
    onError: (e) =>
      showToast(e.message || "Failed to update leave type", "error"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const r = await fetch(`/api/leave-types?id=${id}`, { method: "DELETE" });
      const json = await r.json();
      if (!r.ok) throw new Error(json.error || "Failed to delete leave type");
      return json;
    },
    onSuccess: () => {
      qc.invalidateQueries(["leaveTypes"]);
      showToast("Leave type deleted");
    },
    onError: (e) =>
      showToast(e.message || "Failed to delete leave type", "error"),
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
      total_balance: lt.total_balance,
      monthly_accrual: lt.monthly_accrual,
      color: lt.color || "#2563EB",
      no_clubbing_with: Array.isArray(lt.no_clubbing_with)
        ? lt.no_clubbing_with
        : JSON.parse(lt.no_clubbing_with || "[]"),
    });
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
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

  const handleBalanceChange = (doctorId, leaveTypeId, value) => {
    const balance = parseFloat(value);
    if (isNaN(balance) || balance < 0) return;
    updateBalanceMutation.mutate({
      doctor_id: doctorId,
      leave_type_id: leaveTypeId,
      balance,
    });
  };

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto font-inter">
        {/* Toast */}
        {toast && (
          <div
            className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-5 py-3 rounded-xl shadow-lg text-white text-sm font-semibold transition-all ${
              toast.type === "error"
                ? "bg-red-700 border border-red-500"
                : "bg-emerald-800 border border-emerald-500"
            }`}
          >
            {toast.type === "error" ? <X size={16} /> : <Check size={16} />}
            {toast.message}
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <a
              href="/"
              className="flex items-center justify-center w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 transition-colors"
            >
              <ChevronLeft size={18} className="text-gray-600" />
            </a>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                Leave Management
              </h1>
              <p className="text-sm text-gray-500 mt-0.5">
                Configure leave categories and doctor balances
              </p>
            </div>
          </div>
          {activeTab === "types" && (
            <button
              onClick={openAdd}
              className="flex items-center gap-2 bg-[#2563EB] text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm"
            >
              <Plus size={16} /> Add Leave Type
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-6 w-fit">
          <button
            onClick={() => setActiveTab("types")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              activeTab === "types"
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <Tag size={14} /> Leave Types
          </button>
          <button
            onClick={() => setActiveTab("balances")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              activeTab === "balances"
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <Users size={14} /> Doctor Balances
          </button>
        </div>

        {/* ─── LEAVE TYPES TAB ─── */}
        {activeTab === "types" && (
          <>
            {/* Form */}
            {showForm && (
              <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 mb-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-bold text-gray-900">
                    {editItem ? "Edit Leave Type" : "New Leave Type"}
                  </h2>
                  <button
                    onClick={() => setShowForm(false)}
                    className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
                  >
                    <X size={15} className="text-gray-500" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                      Leave Name *
                    </label>
                    <input
                      value={form.name}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, name: e.target.value }))
                      }
                      placeholder="e.g. Privilege Leave"
                      required
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-400 bg-gray-50"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                        Total Balance (days)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.5"
                        value={form.total_balance}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            total_balance: parseFloat(e.target.value),
                          }))
                        }
                        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-400 bg-gray-50"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                        Monthly Accrual (days)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={form.monthly_accrual}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            monthly_accrual: parseFloat(e.target.value),
                          }))
                        }
                        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-400 bg-gray-50"
                      />
                      <p className="text-xs text-gray-400 mt-1">
                        0 = no monthly accrual
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                      Color
                    </label>
                    <div className="flex gap-3 flex-wrap">
                      {COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setForm((f) => ({ ...f, color: c }))}
                          className="w-8 h-8 rounded-full border-2 transition-all"
                          style={{
                            backgroundColor: c,
                            borderColor:
                              form.color === c ? "#111827" : "transparent",
                            transform:
                              form.color === c ? "scale(1.2)" : "scale(1)",
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  {leaveTypes &&
                    leaveTypes.filter(
                      (lt) => !editItem || lt.id !== editItem.id,
                    ).length > 0 && (
                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                          Cannot be combined with (Clubbing Rules)
                        </label>
                        <div className="flex gap-2 flex-wrap">
                          {leaveTypes
                            .filter((lt) => !editItem || lt.id !== editItem.id)
                            .map((lt) => {
                              const checked = form.no_clubbing_with.includes(
                                lt.name,
                              );
                              return (
                                <button
                                  key={lt.id}
                                  type="button"
                                  onClick={() => toggleClubbingRule(lt.name)}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border-2 transition-colors ${
                                    checked
                                      ? "text-white border-transparent"
                                      : "bg-gray-50 border-gray-200 text-gray-600"
                                  }`}
                                  style={
                                    checked
                                      ? {
                                          backgroundColor:
                                            lt.color || "#2563EB",
                                          borderColor: lt.color || "#2563EB",
                                        }
                                      : {}
                                  }
                                >
                                  {lt.name}
                                </button>
                              );
                            })}
                        </div>
                        <p className="text-xs text-gray-400 mt-1">
                          Selected types cannot overlap with this leave type
                        </p>
                      </div>
                    )}

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="flex-1 border border-gray-200 text-gray-600 py-3 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={
                        createMutation.isPending || updateMutation.isPending
                      }
                      className="flex-1 bg-[#2563EB] text-white py-3 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50"
                    >
                      {createMutation.isPending || updateMutation.isPending
                        ? "Saving…"
                        : editItem
                          ? "Save Changes"
                          : "Create Leave Type"}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {isLoading ? (
              <div className="text-center py-12 text-gray-400 text-sm">
                Loading…
              </div>
            ) : leaveTypes?.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-16 text-center">
                <Leaf size={32} className="text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 font-semibold">
                  No leave types configured
                </p>
                <p className="text-gray-400 text-sm mt-1">
                  Click "Add Leave Type" to get started
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {leaveTypes.map((lt) => {
                  const clubbing = Array.isArray(lt.no_clubbing_with)
                    ? lt.no_clubbing_with
                    : JSON.parse(lt.no_clubbing_with || "[]");
                  return (
                    <div
                      key={lt.id}
                      className="bg-white rounded-2xl border border-[#E5E7EB] p-5 flex items-center justify-between hover:shadow-sm transition-shadow"
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className="w-11 h-11 rounded-xl flex items-center justify-center"
                          style={{
                            backgroundColor: `${lt.color || "#2563EB"}20`,
                          }}
                        >
                          <div
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: lt.color || "#2563EB" }}
                          />
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">{lt.name}</p>
                          <div className="flex items-center gap-4 mt-1">
                            <span className="text-xs text-gray-500">
                              <span className="font-semibold text-gray-700">
                                {lt.total_balance}
                              </span>{" "}
                              days total
                            </span>
                            {parseFloat(lt.monthly_accrual) > 0 && (
                              <span className="text-xs text-gray-500">
                                <span className="font-semibold text-gray-700">
                                  +{lt.monthly_accrual}
                                </span>
                                /month
                              </span>
                            )}
                            {clubbing.length > 0 && (
                              <span className="text-xs text-orange-600 font-semibold">
                                ⚠ No club: {clubbing.join(", ")}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEdit(lt)}
                          className="w-9 h-9 flex items-center justify-center rounded-xl bg-gray-100 hover:bg-gray-200 transition-colors"
                        >
                          <Pencil size={15} className="text-gray-600" />
                        </button>
                        <button
                          onClick={() => deleteMutation.mutate(lt.id)}
                          disabled={deleteMutation.isPending}
                          className="w-9 h-9 flex items-center justify-center rounded-xl bg-red-50 hover:bg-red-100 transition-colors"
                        >
                          <Trash2 size={15} className="text-red-500" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* ─── DOCTOR BALANCES TAB ─── */}
        {activeTab === "balances" && (
          <div>
            <div className="mb-4">
              <p className="text-sm text-gray-500">
                Set each doctor's current leave balance. Changes are saved
                immediately.
              </p>
            </div>

            {doctorsLoading || isLoading ? (
              <div className="text-center py-12 text-gray-400 text-sm">
                Loading…
              </div>
            ) : !doctors?.length ? (
              <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-16 text-center">
                <Users size={32} className="text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 font-semibold">No doctors found</p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-200">
                        <th className="text-left px-5 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider min-w-[160px]">
                          Doctor
                        </th>
                        {(leaveTypes || []).map((lt) => (
                          <th
                            key={lt.id}
                            className="text-center px-4 py-3 text-xs font-bold uppercase tracking-wider min-w-[120px]"
                            style={{ color: lt.color || "#2563EB" }}
                          >
                            <div className="flex flex-col items-center gap-1">
                              <div
                                className="w-2 h-2 rounded-full"
                                style={{
                                  backgroundColor: lt.color || "#2563EB",
                                }}
                              />
                              <span>{lt.name}</span>
                              <span className="text-gray-400 font-normal normal-case">
                                max {lt.total_balance}d
                              </span>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {doctors.map((doc) => {
                        const docBalances = allBalances?.[doc.id] || [];
                        return (
                          <tr
                            key={doc.id}
                            className="hover:bg-gray-50 transition-colors"
                          >
                            <td className="px-5 py-4">
                              <div>
                                <p className="font-semibold text-gray-900 text-sm">
                                  {doc.name}
                                </p>
                                <p className="text-xs text-gray-400">
                                  {doc.specialization || "—"}
                                </p>
                              </div>
                            </td>
                            {(leaveTypes || []).map((lt) => {
                              const bal = docBalances.find(
                                (b) => b.leave_type_id === lt.id,
                              );
                              const currentBalance = bal
                                ? parseFloat(bal.balance)
                                : 0;
                              const maxBalance = parseFloat(lt.total_balance);
                              const pct = Math.min(
                                100,
                                (currentBalance / maxBalance) * 100,
                              );

                              return (
                                <td
                                  key={lt.id}
                                  className="px-4 py-4 text-center"
                                >
                                  <div className="flex flex-col items-center gap-2">
                                    <div className="flex items-center gap-1">
                                      <input
                                        type="number"
                                        min="0"
                                        max={maxBalance}
                                        step="0.5"
                                        defaultValue={currentBalance}
                                        onBlur={(e) => {
                                          const newVal = parseFloat(
                                            e.target.value,
                                          );
                                          if (
                                            !isNaN(newVal) &&
                                            newVal !== currentBalance
                                          ) {
                                            handleBalanceChange(
                                              doc.id,
                                              lt.id,
                                              newVal,
                                            );
                                          }
                                        }}
                                        className="w-16 text-center border border-gray-200 rounded-lg px-2 py-1.5 text-sm font-semibold focus:outline-none focus:border-blue-400 bg-gray-50"
                                        style={{
                                          color:
                                            currentBalance < maxBalance * 0.25
                                              ? "#DC2626"
                                              : currentBalance <
                                                  maxBalance * 0.5
                                                ? "#D97706"
                                                : "#059669",
                                        }}
                                      />
                                      <span className="text-xs text-gray-400">
                                        d
                                      </span>
                                    </div>
                                    {/* Mini progress bar */}
                                    <div className="w-16 h-1 bg-gray-100 rounded-full overflow-hidden">
                                      <div
                                        className="h-1 rounded-full transition-all"
                                        style={{
                                          width: `${pct}%`,
                                          backgroundColor:
                                            lt.color || "#2563EB",
                                        }}
                                      />
                                    </div>
                                  </div>
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="px-5 py-3 bg-gray-50 border-t border-gray-200">
                  <p className="text-xs text-gray-400">
                    💡 Click on any balance field, change the value, then click
                    outside to save instantly.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
