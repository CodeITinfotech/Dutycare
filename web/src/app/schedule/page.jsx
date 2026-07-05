import React, { useState } from "react";
import { useUser } from "@/utils/useUser";
import { useCurrentDoctor, useDutySchedule, useDoctors } from "@/utils/hooks";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
} from "date-fns";
import { Calendar as CalendarIcon, ArrowRightLeft, Plus } from "lucide-react";

function SchedulePage() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const { data: user } = useUser();
  const { data: doctor } = useCurrentDoctor(user?.email);
  const { data: schedule, isLoading } = useDutySchedule(
    format(currentMonth, "yyyy-MM"),
  );
  const { data: doctors } = useDoctors();

  const days = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth),
  });

  const [selectedDay, setSelectedDay] = useState(null);
  const [showSwapModal, setShowSwapModal] = useState(false);
  const [selectedDuty, setSelectedDuty] = useState(null);
  const [targetDoctor, setTargetDoctor] = useState("");

  const handleSwapRequest = async () => {
    if (!selectedDuty || !targetDoctor) return;
    try {
      await fetch("/api/swaps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schedule_id: selectedDuty.id,
          requester_id: doctor.id,
          target_doctor_id: targetDoctor,
        }),
      });
      setShowSwapModal(false);
      alert("Swap request sent!");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto font-inter">
      <header className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight text-gray-900">
            Duty Chart
          </h1>
          <p className="text-sm text-gray-500">
            View and manage hospital shift rotations
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white border border-[#E5E7EB] rounded-lg p-1">
          <button
            onClick={() =>
              setCurrentMonth(
                new Date(currentMonth.setMonth(currentMonth.getMonth() - 1)),
              )
            }
            className="p-2 hover:bg-gray-50 rounded-md text-gray-600"
          >
            &larr;
          </button>
          <span className="px-4 text-sm font-semibold text-gray-900">
            {format(currentMonth, "MMMM yyyy")}
          </span>
          <button
            onClick={() =>
              setCurrentMonth(
                new Date(currentMonth.setMonth(currentMonth.getMonth() + 1)),
              )
            }
            className="p-2 hover:bg-gray-50 rounded-md text-gray-600"
          >
            &rarr;
          </button>
        </div>
      </header>

      <div className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden">
        <div className="grid grid-cols-7 border-b border-[#E5E7EB] bg-gray-50">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div
              key={day}
              className="py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider"
            >
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 min-h-[600px]">
          {/* Add padding for first day offset if needed - keeping it simple for now */}
          {days.map((day) => {
            const dayDuties = schedule?.filter((s) =>
              isSameDay(new Date(s.duty_date), day),
            );
            return (
              <div
                key={day.toString()}
                className={`border-r border-b border-[#E5E7EB] p-2 min-h-[120px] transition-colors hover:bg-gray-50 ${isSameDay(day, new Date()) ? "bg-blue-50/30" : ""}`}
                onClick={() => setSelectedDay(day)}
              >
                <div className="flex justify-between items-start mb-2">
                  <span
                    className={`text-xs font-semibold ${isSameDay(day, new Date()) ? "text-[#2563EB]" : "text-gray-400"}`}
                  >
                    {format(day, "d")}
                  </span>
                </div>
                <div className="space-y-1">
                  {dayDuties?.map((duty) => (
                    <div
                      key={duty.id}
                      className={`text-[10px] px-1.5 py-1 rounded border leading-none truncate cursor-pointer transition-all hover:brightness-95 ${
                        duty.shift_type === "day"
                          ? "bg-blue-50 border-blue-100 text-blue-700"
                          : "bg-indigo-50 border-indigo-100 text-indigo-700"
                      }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (duty.doctor_id === doctor?.id) {
                          setSelectedDuty(duty);
                          setShowSwapModal(true);
                        }
                      }}
                    >
                      <span className="font-bold">
                        {duty.shift_type === "day" ? "D:" : "N:"}
                      </span>{" "}
                      {duty.doctor_name}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Swap Modal */}
      {showSwapModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white rounded-xl border border-[#E5E7EB] p-6 shadow-xl animate-in fade-in zoom-in duration-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">
              Request Duty Swap
            </h2>
            <p className="text-sm text-gray-500 mb-6">
              Ask another doctor to take your {selectedDuty?.shift_type} shift
              on {format(new Date(selectedDuty?.duty_date), "MMM dd")}.
            </p>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-medium uppercase tracking-wider text-gray-500">
                  Target Doctor
                </label>
                <select
                  value={targetDoctor}
                  onChange={(e) => setTargetDoctor(e.target.value)}
                  className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:ring-offset-2"
                >
                  <option value="">Select a doctor</option>
                  {doctors
                    ?.filter((d) => d.id !== doctor?.id)
                    .map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setShowSwapModal(false)}
                  className="flex-1 bg-white border border-[#E5E7EB] rounded-sm py-2 text-sm font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSwapRequest}
                  className="flex-1 bg-[#2563EB] text-white rounded-sm py-2 text-sm font-medium hover:bg-blue-700"
                >
                  Send Request
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SchedulePage;
