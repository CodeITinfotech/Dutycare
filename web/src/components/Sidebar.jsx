import React from "react";
import {
  Calendar,
  ClipboardList,
  UserCircle,
  LayoutDashboard,
  LogOut,
  Settings,
  Leaf,
} from "lucide-react";
import useUser from "@/utils/useUser";

const Sidebar = () => {
  const { data: user } = useUser();

  const navItems = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/" },
    { name: "Duty Chart", icon: Calendar, path: "/schedule" },
    { name: "Leave Plans", icon: ClipboardList, path: "/leaves" },
    { name: "Handovers", icon: Settings, path: "/handovers" },
    { name: "Coordinator", icon: UserCircle, path: "/coordinator" },
    { name: "Manage Leaves", icon: Leaf, path: "/manage-leaves" },
  ];

  const currentPath =
    typeof window !== "undefined" ? window.location.pathname : "/";

  return (
    <div className="fixed left-0 top-0 flex h-full w-64 flex-col border-r border-[#E5E7EB] bg-white font-inter">
      <div className="flex h-16 items-center px-6 border-b border-[#E5E7EB]">
        <span className="text-lg font-semibold tracking-tight text-[#2563EB]">
          DutyCare
        </span>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {navItems.map((item) => {
          const isActive = currentPath === item.path;
          return (
            <a
              key={item.name}
              href={item.path}
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-[#EFF6FF] text-[#2563EB]"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <item.icon size={18} />
              {item.name}
            </a>
          );
        })}
      </nav>

      <div className="border-t border-[#E5E7EB] p-4">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="h-8 w-8 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center">
            <span className="text-xs font-semibold text-gray-600 uppercase">
              {user?.name?.[0] || "D"}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-gray-900 truncate">
              {user?.name}
            </p>
            <p className="text-[10px] text-gray-500 truncate">{user?.email}</p>
          </div>
        </div>
        <a
          href="/account/logout"
          className="mt-2 flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <LogOut size={18} />
          Logout
        </a>
      </div>
    </div>
  );
};

export default Sidebar;
