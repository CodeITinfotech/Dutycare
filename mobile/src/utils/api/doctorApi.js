import { fetchWithAuth } from "@/utils/fetchWithAuth";
import { BASE } from "@/utils/constants";

export const fetchDoctorByEmail = (email) =>
  fetchWithAuth(`${BASE}/api/doctors?email=${encodeURIComponent(email)}`).then(
    (r) => r.json(),
  );

export const fetchAllDoctors = () =>
  fetchWithAuth(`${BASE}/api/doctors`).then((r) => r.json());
