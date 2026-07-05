import { fetchWithAuth } from "@/utils/fetchWithAuth";
import { BASE } from "@/utils/constants";

export const fetchHandovers = () =>
  fetchWithAuth(`${BASE}/api/handovers`).then((r) => r.json());
