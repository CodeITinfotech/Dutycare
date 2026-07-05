import React, { useState } from "react";
import { useUser } from "@/utils/useUser";
import { useCurrentDoctor, useLeavePlans } from "@/utils/hooks";
import { format } from "date-fns";
import {
  Plus,
  Clock,
  CheckCircle2,
  XCircle,
  CalendarDays,
  FileText,
} from "lucide-react";
import DatePicker from "@/components/DatePicker";

// Modern styled input wrapper
function FieldLabel({ children, required }) {
  return (
    <label className="text-xs font-semibold uppercase tracking-wider text-gray-500 flex items-center gap-1">
      {children}
      {required && <span className="text-red-400">*</span>}
    </label>
  );
}

function LeavePage() {
  const { data: user } = useUser();
  const { data: doctor } = useCurrentDoctor(user?.email);
  const { data: leaves, refetch } = useLeavePlans(doctor?.id);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccess(false);
    try {
      const res = await fetch("/api/leave-plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctor_id: doctor.id,
          start_date: startDate,
          end_date: endDate,
          notes,
        }),
      });
      if (res.ok) {
        setStartDate("");
        setEndDate("");
        setNotes("");
        setSuccess(true);
        refetch();
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "approved":
        return "bg-emerald-50 border-emerald-200 text-emerald-700";
      case "rejected":
        return "bg-red-50 border-red-200 text-red-700";
      default:
        return "bg-amber-50 border-amber-200 text-amber-700";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "approved":
        return <CheckCircle2 size={13} />;
      case "rejected":
        return <XCircle size={13} />;
      default:
        return <Clock size={13} />;
    }
  };

  const daysBetween = (s, e) => {
    if (!s || !e) return 0;
    const diff = new Date(e) - new Date(s);
    return Math.max(0, Math.round(diff / 86400000) + 1);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 font-inter">
      {/* Page Header */}
      <header className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900">
          Leave Management
        </h1>
        <p className="text-sm text-gray-500">
          Plan your time off and track approval status in real-time
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Submit Request */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm sticky top-8 overflow-hidden">
            {/* Card Header */}
            <div className="bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-white/20 flex items-center justify-center">
                  <Plus size={18} className="text-white" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white">
                    New Leave Request
                  </h2>
                  <p className="text-xs text-blue-200">
                    Submit your leave plan
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <DatePicker
                label="Start Date"
                required
                value={startDate}
                onChange={setStartDate}
                placeholder="Pick start date"
              />

              <DatePicker
                label="End Date"
                required
                value={endDate}
                onChange={setEndDate}
                placeholder="Pick end date"
                minDate={startDate ? new Date(startDate) : undefined}
              />

              {/* Duration indicator */}
              {startDate && endDate && (
                <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-xl px-4 py-2.5">
                  <CalendarDays size={14} className="text-[#2563EB]" />
                  <span className="text-xs font-semibold text-[#2563EB]">
                    {daysBetween(startDate, endDate)} day
                    {daysBetween(startDate, endDate) !== 1 ? "s" : ""} leave
                  </span>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500 flex items-center gap-1">
                  Reason / Notes
                </label>
                <div className="relative">
                  <FileText
                    size={15}
                    className="absolute left-3.5 top-3 text-gray-400 pointer-events-none"
                  />
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    className="w-full rounded-xl border border-[#E5E7EB] pl-9 pr-4 py-2.5 text-sm placeholder:text-gray-400 focus:border-[#2563EB] focus:outline-none focus:ring-4 focus:ring-[#2563EB]/10 transition-all duration-150 resize-none hover:border-gray-300"
                    placeholder="Family event, medical leave, personal..."
                  />
                </div>
              </div>

              {success && (
                <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 size={14} />
                  Request submitted successfully!
                </div>
              )}

              <button
                disabled={submitting || !startDate || !endDate}
                className="w-full rounded-xl bg-[#2563EB] px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-blue-700 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-sm shadow-blue-200 flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <svg
                      className="animate-spin h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v8H4z"
                      />
                    </svg>
                    Submitting...
                  </>
                ) : (
                  "Submit Leave Request"
                )}
              </button>
            </form>
          </div>
        </div>

        {/* History */}
        <div className="lg:col-span-3 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Your Leave History
            </h2>
            <span className="text-xs text-gray-400 font-medium bg-gray-100 rounded-full px-3 py-1">
              {leaves?.length || 0} request{leaves?.length !== 1 ? "s" : ""}
            </span>
          </div>
          <div className="space-y-3">
            {leaves?.length > 0 ? (
              leaves.map((leave) => (
                <div
                  key={leave.id}
                  className="bg-white rounded-2xl border border-[#E5E7EB] p-5 flex items-center justify-between hover:shadow-sm transition-shadow duration-200 group"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-blue-50 flex flex-col items-center justify-center border border-blue-100 shrink-0">
                      <span className="text-xs font-bold text-[#2563EB]">
                        {format(
                          new Date(leave.start_date),
                          "MMM",
                        ).toUpperCase()}
                      </span>
                      <span className="text-lg font-black text-[#2563EB] leading-none">
                        {format(new Date(leave.start_date), "d")}
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold text-gray-900">
                        {format(new Date(leave.start_date), "MMM d")} →{" "}
                        {format(new Date(leave.end_date), "MMM d, yyyy")}
                      </p>
                      <p className="text-xs text-gray-500">
                        {daysBetween(leave.start_date, leave.end_date)} day
                        {daysBetween(leave.start_date, leave.end_date) !== 1
                          ? "s"
                          : ""}{" "}
                        · {leave.notes || "No reason specified"}
                      </p>
                    </div>
                  </div>
                  <div
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 border shrink-0 ${getStatusStyle(leave.status)}`}
                  >
                    {getStatusIcon(leave.status)}
                    <span className="capitalize">{leave.status}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-16 text-center">
                <div className="h-12 w-12 rounded-xl bg-gray-100 flex items-center justify-center mx-auto mb-3">
                  <CalendarDays size={22} className="text-gray-400" />
                </div>
                <p className="text-sm font-medium text-gray-500">
                  No leave requests yet
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Use the form to submit your first request
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .animate-spin { animation: spin 0.8s linear infinite; }
      `}</style>
    </div>
  );
}

export default LeavePage;
