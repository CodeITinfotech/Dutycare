import { useState } from "react";
import { View, ScrollView, RefreshControl } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { CoordinatorHeader } from "./CoordinatorHeader";
import { CoordinatorStats } from "./CoordinatorStats";
import { GenerateScheduleCard } from "./GenerateScheduleCard";
import { PendingLeavesList } from "./PendingLeavesList";
import { TeamList } from "./TeamList";
import { RecentSwapsList } from "./RecentSwapsList";
import {
  fetchLeavePlans,
  updateLeavePlanStatus,
} from "@/utils/api/leavePlanApi";
import { fetchAllDoctors } from "@/utils/api/doctorApi";
import { fetchSwaps } from "@/utils/api/swapApi";

export function CoordinatorHome({ user, insets, signOut }) {
  const [refreshing, setRefreshing] = useState(false);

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

  const pendingLeaves = Array.isArray(leavePlans)
    ? leavePlans.filter((l) => l.status === "pending")
    : [];
  const doctorList = Array.isArray(allDoctors) ? allDoctors : [];
  const swapList = Array.isArray(swaps) ? swaps.slice(0, 4) : [];
  const firstName = (user?.name || "Coordinator").split(" ")[0];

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

      <View>
        <CoordinatorHeader
          firstName={firstName}
          signOut={signOut}
          insets={insets}
        />
        <CoordinatorStats
          doctorCount={doctorList.length}
          pendingCount={pendingLeaves.length}
          swapCount={swapList.length}
        />
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: 16,
          paddingBottom: insets.bottom + 24,
          gap: 20,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => {
              setRefreshing(true);
              await refetchLeaves();
              setRefreshing(false);
            }}
            tintColor="#7C3AED"
          />
        }
      >
        <GenerateScheduleCard />
        <PendingLeavesList
          pendingLeaves={pendingLeaves}
          onLeaveAction={handleLeaveAction}
        />
        <TeamList doctors={doctorList} />
        <RecentSwapsList swaps={swapList} />
      </ScrollView>
    </View>
  );
}
