import { fetchWithAuth } from "@/utils/fetchWithAuth";
import { BASE } from "@/utils/constants";

export const fetchSwaps = () =>
  fetchWithAuth(`${BASE}/api/swaps`).then((r) => r.json());
