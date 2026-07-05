import React, { useState } from "react";
import { useUser } from "@/utils/useUser";
import { useCurrentDoctor, useHandovers } from "@/utils/hooks";
import { format } from "date-fns";
import { ClipboardList, Plus, History } from "lucide-react";

function HandoverPage() {
  const { data: user } = useUser();
  const { data: doctor } = useCurrentDoctor(user?.email);
  const { data: handovers, refetch } = useHandovers();

  const [details, setDetails] = useState("");
  const [tasks, setTasks] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/handovers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctor_id: doctor.id,
          patient_details: details,
          pending_tasks: tasks,
        }),
      });
      if (res.ok) {
        setDetails("");
        setTasks("");
        refetch();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 font-inter">
      <header className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900">
          Patient Handovers
        </h1>
        <p className="text-sm text-gray-500">
          Document patient status and pending tasks for the next shift
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Create Handover */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-[#E5E7EB] p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
              <Plus size={20} className="text-[#2563EB]" />
              New Handover
            </h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-medium uppercase tracking-wider text-gray-500">
                  Patient Details & Handover Notes
                </label>
                <textarea
                  required
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  rows={6}
                  className="w-full rounded-sm border border-[#E5E7EB] px-4 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:ring-offset-2"
                  placeholder="Enter details about pending patients, room numbers, etc..."
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium uppercase tracking-wider text-gray-500">
                  Pending Tasks
                </label>
                <textarea
                  value={tasks}
                  onChange={(e) => setTasks(e.target.value)}
                  rows={3}
                  className="w-full rounded-sm border border-[#E5E7EB] px-4 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:ring-offset-2"
                  placeholder="List specific tasks for the incoming doctor..."
                />
              </div>
              <button
                disabled={submitting}
                className="w-full rounded-sm bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-blue-700 disabled:opacity-50"
              >
                {submitting ? "Submit Handover" : "Submit Handover"}
              </button>
            </form>
          </div>
        </div>

        {/* Handover History */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <History size={20} className="text-gray-400" />
            Recent Handovers
          </h2>
          <div className="space-y-4">
            {handovers?.length > 0 ? (
              handovers.map((h) => (
                <div
                  key={h.id}
                  className="bg-white rounded-xl border border-[#E5E7EB] p-6 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-3">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-blue-50 flex items-center justify-center text-[#2563EB] text-xs font-bold">
                        {h.doctor_name[0]}
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-sm font-semibold text-gray-900">
                          {h.doctor_name}
                        </p>
                        <p className="text-[10px] text-gray-500 uppercase tracking-wider font-medium">
                          {format(new Date(h.handover_date), "MMMM do, yyyy")}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] text-gray-400 font-mono">
                      #{h.id}
                    </span>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1">
                        Details
                      </p>
                      <p className="text-sm text-gray-700 whitespace-pre-wrap">
                        {h.patient_details}
                      </p>
                    </div>
                    {h.pending_tasks && (
                      <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                        <p className="text-[10px] font-semibold text-orange-600 uppercase tracking-widest mb-1">
                          Pending Tasks
                        </p>
                        <p className="text-sm text-gray-600 whitespace-pre-wrap">
                          {h.pending_tasks}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500 italic">
                No handover records found.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default HandoverPage;
