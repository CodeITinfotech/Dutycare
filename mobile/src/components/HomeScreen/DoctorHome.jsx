import { useState } from "react";
import { View, ScrollView, RefreshControl } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { format, isToday, isTomorrow, parseISO } from "date-fns";
import { StatusBar } from "expo-status-bar";
import { DoctorHeader } from "./DoctorHeader";
import { TomorrowDutyAlert } from "./TomorrowDutyAlert";
import { UpcomingDutiesList } from "./UpcomingDutiesList";
import { RecentHandoversList } from "./RecentHandoversList";
import { GenerateScheduleCard } from "./GenerateScheduleCard";
import { PendingLeavesList } from "./PendingLeavesList";
import { TeamList } from "./TeamList";
import { RecentSwapsList } from "./RecentSwapsList";
import { fetchSchedule } from "@/utils/api/scheduleApi";
import { fetchHandovers } from "@/utils/api/handoverApi";
import {
  fetchLeavePlans,
  updateLeavePlanStatus,
} from "@/utils/api/leavePlanApi";
import { fetchAllDoctors } from "@/utils/api/doctorApi";
import { fetchSwaps } from "@/utils/api/swapApi";

export function DoctorHome({ user, doctor, insets, signOut }) {
  const [refreshing, setRefreshing] = useState(false);
  const thisMonth = format(new Date(), "yyyy-MM");

  const { data: schedule, refetch } = useQuery({
    queryKey: ["schedule", thisMonth],
    queryFn: () => fetchSchedule(thisMonth),
  });
  const { data: handovers } = useQuery({
    queryKey: ["handovers"],
    queryFn: fetchHandovers,
  });
  const { data: leavePlans, refetch: refetchLeaves } = useQuery({
    queryKey: ["leave-plans-all"],
    queryFn: fetchLeavePlans,
  });
  const { data: allDoctors } = useQuery({
    queryKey: ["doctors-all"],
    queryFn: fetchAllDoctors,
  });
  const { data: swaps } = useQuery({
    queryKey: ["swaps-all"],
    queryFn: fetchSwaps,
  });

  const scheduleArray = Array.isArray(schedule) ? schedule : [];
  const myDuties = scheduleArray.filter((s) => s.doctor_id === doctor?.id);
  const todayDuties = myDuties.filter((s) => isToday(parseISO(s.duty_date)));
  const tomorrowDuties = myDuties.filter((s) =>
    isTomorrow(parseISO(s.duty_date)),
  );
  const upcomingDuties = myDuties
    .filter((s) => {
      const d = parseISO(s.duty_date);
      return d > new Date() && !isToday(d);
    })
    .slice(0, 5);
  const recentHandovers = Array.isArray(handovers) ? handovers.slice(0, 3) : [];
  const pendingLeaves = Array.isArray(leavePlans)
    ? leavePlans.filter((l) => l.status === "pending")
    : [];
  const doctorList = Array.isArray(allDoctors) ? allDoctors : [];
  const swapList = Array.isArray(swaps) ? swaps.slice(0, 4) : [];
  const firstName = (user?.name || "Doctor").split(" ")[0];

  const handleLeaveAction = async (id, status) => {
    try {
      await updateLeavePlanStatus(id, status);
      refetchLeaves();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#F8FAFC" }}>
      <StatusBar style="light" />

      <DoctorHeader
        firstName={firstName}
        todayDuties={todayDuties}
        signOut={signOut}
        insets={insets}
        pendingCount={pendingLeaves.length}
        teamCount={doctorList.length}
        myShifts={myDuties.length}
      />

      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => {
              setRefreshing(true);
              await Promise.all([refetch(), refetchLeaves()]);
              setRefreshing(false);
            }}
            tintColor="#2563EB"
          />
        }
      >
        <TomorrowDutyAlert tomorrowDuties={tomorrowDuties} />
        <View style={{ padding: 16, gap: 20 }}>
          <GenerateScheduleCard />
          <PendingLeavesList
            pendingLeaves={pendingLeaves}
            onLeaveAction={handleLeaveAction}
          />
          <UpcomingDutiesList duties={upcomingDuties} />
          <TeamList doctors={doctorList} />
          <RecentSwapsList swaps={swapList} />
          <RecentHandoversList handovers={recentHandovers} />
        </View>
      </ScrollView>
    </View>
  );
}
