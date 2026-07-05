import { fetchWithAuth } from "@/utils/fetchWithAuth";
import { BASE } from "@/utils/constants";

export const fetchLeavePlans = () =>
  fetchWithAuth(`${BASE}/api/leave-plans`).then((r) => r.json());

export const updateLeavePlanStatus = (id, status) =>
  fetchWithAuth(`${BASE}/api/leave-plans`, {
    method: "PUT",
    body: JSON.stringify({ id, status }),
  });
