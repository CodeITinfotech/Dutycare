import React from "react";
import Sidebar from "@/components/Sidebar";
import useUser from "@/utils/useUser";
import { useCurrentDoctor } from "@/utils/hooks";

const AppLayout = ({ children }) => {
  const { data: user, loading } = useUser();
  const { data: doctor, loading: doctorLoading } = useCurrentDoctor(
    user?.email,
  );

  // Redirect to onboarding if doctor profile doesn't exist
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const currentPath = window.location.pathname;
      if (
        !loading &&
        user &&
        !doctorLoading &&
        !doctor &&
        currentPath !== "/onboarding" &&
        currentPath !== "/auth/callback"
      ) {
        window.location.href = "/onboarding";
      }
    }
  }, [user, doctor, loading, doctorLoading]);

  if (loading || (user && doctorLoading)) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#F9FAFB]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#2563EB] border-t-transparent" />
      </div>
    );
  }

  // Hide sidebar for auth pages, onboarding, and auth callback
  const hideSidebar =
    typeof window !== "undefined" &&
    (window.location.pathname.startsWith("/account/") ||
      window.location.pathname === "/onboarding" ||
      window.location.pathname === "/auth/callback");

  if (!user || hideSidebar) return <>{children}</>;

  return (
    <div className="flex min-h-screen bg-[#F9FAFB] font-inter">
      <Sidebar />
      <main className="ml-64 w-full p-8">{children}</main>
    </div>
  );
};

export default AppLayout;
