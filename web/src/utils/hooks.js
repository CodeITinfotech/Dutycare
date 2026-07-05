import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export function useDoctors() {
  return useQuery({
    queryKey: ["doctors"],
    queryFn: async () => {
      const res = await fetch("/api/doctors");
      if (!res.ok) throw new Error("Failed to fetch doctors");
      return res.json();
    },
  });
}

export function useCurrentDoctor(email) {
  return useQuery({
    queryKey: ["doctor", email],
    queryFn: async () => {
      if (!email) return null;
      const res = await fetch(`/api/doctors?email=${email}`);
      if (!res.ok) throw new Error("Failed to fetch current doctor");
      return res.json();
    },
    enabled: !!email,
  });
}

export function useDutySchedule(month, doctorId) {
  return useQuery({
    queryKey: ["schedule", month, doctorId],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (month) params.append("month", month);
      if (doctorId) params.append("doctorId", doctorId);
      const res = await fetch(`/api/schedule?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch schedule");
      return res.json();
    },
  });
}

export function useLeavePlans(doctorId) {
  return useQuery({
    queryKey: ["leave-plans", doctorId],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (doctorId) params.append("doctorId", doctorId);
      const res = await fetch(`/api/leave-plans?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch leave plans");
      return res.json();
    },
  });
}

export function useSwapRequests(doctorId) {
  return useQuery({
    queryKey: ["swaps", doctorId],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (doctorId) params.append("doctorId", doctorId);
      const res = await fetch(`/api/swaps?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch swaps");
      return res.json();
    },
  });
}

export function useHandovers() {
  return useQuery({
    queryKey: ["handovers"],
    queryFn: async () => {
      const res = await fetch("/api/handovers");
      if (!res.ok) throw new Error("Failed to fetch handovers");
      return res.json();
    },
  });
}
