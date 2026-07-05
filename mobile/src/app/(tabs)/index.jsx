import { View, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { useUser } from "@/utils/auth/useUser";
import { useAuth } from "@/utils/auth/useAuth";
import { fetchDoctorByEmail } from "@/utils/api/doctorApi";
import { DoctorHome } from "@/components/HomeScreen/DoctorHome";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { data: user } = useUser();
  const { signOut } = useAuth();

  const { data: doctor, isLoading: doctorLoading } = useQuery({
    queryKey: ["doctor", user?.email],
    queryFn: () => fetchDoctorByEmail(user?.email),
    enabled: !!user?.email,
  });

  if (!user || doctorLoading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#F8FAFC",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <DoctorHome user={user} doctor={doctor} insets={insets} signOut={signOut} />
  );
}
