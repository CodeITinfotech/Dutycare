import React from "react";
import { useUser } from "@/utils/useUser";
import {
  useCurrentDoctor,
  useDutySchedule,
  useSwapRequests,
} from "@/utils/hooks";
import { Calendar, Clock, AlertCircle, ArrowRightLeft } from "lucide-react";
import { format } from "date-fns";

function Dashboard() {
  const { data: user } = useUser();
  const { data: doctor } = useCurrentDoctor(user?.email);
  const { data: schedule, refetch: refetchSchedule } = useDutySchedule(
    format(new Date(), "yyyy-MM"),
    doctor?.id,
  );
  const { data: swaps, refetch: refetchSwaps } = useSwapRequests(doctor?.id);

  const today = format(new Date(), "yyyy-MM-dd");
  const todayDuty = schedule?.find(
    (s) => format(new Date(s.duty_date), "yyyy-MM-dd") === today,
  );
  const upcomingDuties = schedule
    ?.filter((s) => new Date(s.duty_date) > new Date())
    .slice(0, 3);
  const pendingSwaps = swaps?.filter(
    (s) => s.status === "pending" && s.target_doctor_id === doctor?.id,
  );

  const handleSwapAction = async (id, status) => {
    try {
      await fetch("/api/swaps", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      refetchSwaps();
      refetchSchedule();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <header className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900">
          Good morning, {doctor?.name || user?.name}
        </h1>
        <p className="text-sm text-gray-500">
          Here is what's happening today at the hospital.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Today's Duty */}
        <div className="md:col-span-2 bg-white rounded-xl border border-[#E5E7EB] p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-base font-semibold text-gray-900">
              Today's Duty
            </h2>
            <div className="bg-white border border-[#E5E7EB] rounded-full px-3 py-1 text-xs text-gray-700 inline-flex items-center gap-1.5">
              <Calendar size={14} className="text-gray-400" />
              {format(new Date(), "MMMM do, yyyy")}
            </div>
          </div>

          {todayDuty ? (
            <div className="flex items-center gap-6">
              <div className="h-16 w-16 rounded-full bg-[#EFF6FF] flex items-center justify-center text-[#2563EB]">
                <Clock size={32} />
              </div>
              <div className="space-y-1">
                <p className="text-lg font-semibold text-gray-900 capitalize">
                  {todayDuty.shift_type} Shift
                </p>
                <p className="text-sm text-gray-500">
                  {todayDuty.shift_type === "day"
                    ? "09:00 AM - 05:00 PM"
                    : "05:00 PM - 10:00 AM (Next Day)"}
                </p>
                <div className="inline-flex items-center gap-1.5 bg-green-50 text-green-600 rounded-full px-2.5 py-0.5 text-xs font-medium">
                  <div className="h-1.5 w-1.5 rounded-full bg-green-500" />
                  Active Now
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <AlertCircle size={40} className="text-gray-200 mb-2" />
              <p className="text-sm font-medium text-gray-500">
                No duty scheduled for today
              </p>
              <p className="text-xs text-gray-400">Enjoy your day off!</p>
            </div>
          )}
        </div>

        {/* Swap Requests */}
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">
            Pending Swaps
          </h2>
          <div className="space-y-3">
            {pendingSwaps?.length > 0 ? (
              pendingSwaps.map((swap) => (
                <div
                  key={swap.id}
                  className="p-3 rounded-lg border border-[#E5E7EB] bg-gray-50"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <ArrowRightLeft size={14} className="text-blue-500" />
                    <p className="text-xs font-semibold text-gray-900">
                      {swap.requester_name} requests a swap
                    </p>
                  </div>
                  <p className="text-[10px] text-gray-500 mb-2">
                    Date: {format(new Date(swap.duty_date), "MMM dd")} (
                    {swap.shift_type})
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleSwapAction(swap.id, "rejected")}
                      className="flex-1 bg-white border border-[#E5E7EB] rounded px-2 py-1 text-[10px] font-medium hover:bg-gray-50"
                    >
                      Decline
                    </button>
                    <button
                      onClick={() => handleSwapAction(swap.id, "accepted")}
                      className="flex-1 bg-[#2563EB] text-white rounded px-2 py-1 text-[10px] font-medium hover:bg-blue-700"
                    >
                      Accept
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-gray-400 text-center py-4">
                No pending requests
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Upcoming Duties */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">Upcoming Shifts</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {upcomingDuties?.length > 0 ? (
            upcomingDuties.map((duty) => (
              <div
                key={duty.id}
                className="bg-white rounded-xl border border-[#E5E7EB] p-5 hover:border-gray-300 transition-colors"
              >
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
                  {format(new Date(duty.duty_date), "EEEE, MMM dd")}
                </p>
                <p className="text-base font-semibold text-gray-900 capitalize mb-3">
                  {duty.shift_type} Duty
                </p>
                <div className="bg-blue-50 text-blue-600 rounded-full px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1.5">
                  View Details
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-gray-500">
              No upcoming duties scheduled.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
