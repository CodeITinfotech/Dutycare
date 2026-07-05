import { fetchWithAuth } from "@/utils/fetchWithAuth";
import { BASE } from "@/utils/constants";

export const fetchSchedule = (month) =>
  fetchWithAuth(`${BASE}/api/schedule?month=${month}`).then((r) => r.json());

export const generateSchedule = (year, month) =>
  fetchWithAuth(`${BASE}/api/schedule/generate`, {
    method: "POST",
    body: JSON.stringify({ year, month }),
  });
