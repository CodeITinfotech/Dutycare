import React, { useState } from "react";
import { useUser } from "@/utils/useUser";
import {
  useCurrentDoctor,
  useLeavePlans,
  useDoctors,
  useDutySchedule,
  useSwapRequests,
} from "@/utils/hooks";
import { format } from "date-fns";
import {
  Wand2,
  Check,
  X,
  AlertTriangle,
  ArrowRightLeft,
  Leaf,
} from "lucide-react";

function CoordinatorPage() {
  const { data: user } = useUser();
  const { data: doctor } = useCurrentDoctor(user?.email);
  const { data: leaves, refetch: refetchLeaves } = useLeavePlans();
  const { data: doctors } = useDoctors();
  const { data: swaps } = useSwapRequests();
  const { refetch: refetchSchedule } = useDutySchedule(
    format(new Date(), "yyyy-MM"),
  );

  const [generating, setGenerating] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), "MM"));
  const [selectedYear, setSelectedYear] = useState(format(new Date(), "yyyy"));

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await fetch("/api/schedule/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ year: selectedYear, month: selectedMonth }),
      });
      if (res.ok) {
        alert("Schedule generated successfully!");
        refetchSchedule();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  const handleLeaveStatus = async (id, status) => {
    try {
      await fetch("/api/leave-plans", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      refetchLeaves();
    } catch (err) {
      console.error(err);
    }
  };

  const pendingLeaves = leaves?.filter((l) => l.status === "pending");
  const recentSwaps = swaps?.slice(0, 5);

  return (
    <div className="max-w-6xl mx-auto space-y-8 font-inter">
      <header className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900">
          Coordinator Panel
        </h1>
        <p className="text-sm text-gray-500">
          Manage doctor leaves and automate schedule generation
        </p>
      </header>

      {/* Manage Leaves shortcut */}
      <a
        href="/manage-leaves"
        className="flex items-center gap-4 bg-white border border-[#E5E7EB] rounded-xl p-5 hover:shadow-md transition-shadow group"
      >
        <div className="w-11 h-11 rounded-xl bg-emerald-50 flex items-center justify-center">
          <Leaf size={20} className="text-emerald-600" />
        </div>
        <div className="flex-1">
          <p className="font-semibold text-gray-900">Manage Leaves</p>
          <p className="text-sm text-gray-500">
            Configure leave categories, balances &amp; clubbing rules
          </p>
        </div>
        <span className="text-sm font-semibold text-[#2563EB] group-hover:underline">
          Open →
        </span>
      </a>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Auto Generate */}
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-8 space-y-6">
          <div className="space-y-2">
            <h2 className="text-xl font-semibold text-gray-900">
              Generate Monthly Schedule
            </h2>
            <p className="text-sm text-gray-500">
              Our algorithm will automatically distribute shifts while
              respecting doctor leave plans.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wider text-gray-500">
                Month
              </label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
              >
                {[
                  "01",
                  "02",
                  "03",
                  "04",
                  "05",
                  "06",
                  "07",
                  "08",
                  "09",
                  "10",
                  "11",
                  "12",
                ].map((m) => (
                  <option key={m} value={m}>
                    {format(new Date(2026, parseInt(m) - 1), "MMMM")}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wider text-gray-500">
                Year
              </label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
              >
                <option value="2026">2026</option>
                <option value="2027">2027</option>
              </select>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={generating}
            className="w-full bg-[#2563EB] text-white rounded-sm py-3 text-sm font-semibold flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <Wand2 size={18} />
            {generating ? "Generating..." : "Generate Duty Chart"}
          </button>
        </div>

        {/* Right Column */}
        <div className="space-y-8">
          {/* Leave Approvals */}
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Pending Leave Requests
            </h2>
            <div className="space-y-3">
              {pendingLeaves?.length > 0 ? (
                pendingLeaves.map((leave) => (
                  <div
                    key={leave.id}
                    className="bg-white rounded-xl border border-[#E5E7EB] p-4 flex items-center justify-between"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-gray-900">
                        {leave.doctor_name}
                      </p>
                      <p className="text-[10px] text-gray-500">
                        {format(new Date(leave.start_date), "MMM dd")} -{" "}
                        {format(new Date(leave.end_date), "MMM dd")}
                      </p>
                      <p className="text-[10px] italic text-gray-400">
                        "{leave.notes || "No reason"}"
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleLeaveStatus(leave.id, "rejected")}
                        className="p-2 rounded-full border border-red-100 text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <X size={16} />
                      </button>
                      <button
                        onClick={() => handleLeaveStatus(leave.id, "approved")}
                        className="p-2 rounded-full border border-green-100 text-green-500 hover:bg-green-50 transition-colors"
                      >
                        <Check size={16} />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-gray-50 rounded-xl border border-dashed border-gray-200 p-8 text-center">
                  <p className="text-xs text-gray-500">
                    No pending requests to review.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Swap Visibility */}
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Recent Duty Swaps
            </h2>
            <div className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden">
              {recentSwaps?.length > 0 ? (
                <div className="divide-y divide-[#E5E7EB]">
                  {recentSwaps.map((swap) => (
                    <div
                      key={swap.id}
                      className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-blue-50 flex items-center justify-center text-[#2563EB]">
                          <ArrowRightLeft size={14} />
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-sm font-medium text-gray-900">
                            {swap.requester_name} &rarr; {swap.target_name}
                          </p>
                          <p className="text-[10px] text-gray-500">
                            {format(new Date(swap.duty_date), "MMM dd")} (
                            {swap.shift_type})
                          </p>
                        </div>
                      </div>
                      <div
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                          swap.status === "accepted"
                            ? "bg-green-50 border-green-100 text-green-600"
                            : swap.status === "rejected"
                              ? "bg-red-50 border-red-100 text-red-600"
                              : "bg-orange-50 border-orange-100 text-orange-600"
                        }`}
                      >
                        {swap.status.toUpperCase()}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-gray-500">
                  No swap activity recorded.
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default CoordinatorPage;
