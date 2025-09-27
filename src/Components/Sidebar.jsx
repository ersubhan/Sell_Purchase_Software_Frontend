import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

import {
  LayoutDashboard,
  PackagePlus,
  BookCopy,
  PieChart,
  Wallet,
  Users,
  HandCoins,
  ShoppingBag,
  Cpu,
  Landmark,
  TicketPercent,
  ClipboardList,
  Banknote,
  TruckElectric,
  NotebookPen,
  UserCog,
  LogOut,
} from "lucide-react";

const iconMap = {
  LayoutDashboard,
  PackagePlus,
  BookCopy,
  PieChart,
  Wallet,
  Users,
  HandCoins,
  ShoppingBag,
  Cpu,
  Landmark,
  TicketPercent,
  ClipboardList,
  Banknote,
  TruckElectric,
  NotebookPen,
  UserCog,
};

const Sidebar = () => {
  const location = useLocation();
  const [activeItem, setActiveItem] = useState("/");
  const [menuItems, setMenuItems] = useState([]);
  const navigate = useNavigate();

  // Role is stored in localStorage: "admin" or "superadmin" or "employee"
  const role = localStorage.getItem("role");
  const viewPages = JSON.parse(localStorage.getItem("viewPages") || "[]");

  const baseURL = import.meta.env.VITE_BASE_URL; // Replace with your backend URL

  const handleClick = (path) => {
    if (path === "/logout") {
      localStorage.clear();
      navigate("/login");
      setActiveItem("/");
      return;
    }

    setActiveItem(path);
    navigate(path);
  };

  useEffect(() => {
    setActiveItem(location.pathname);
  }, [location.pathname]);

  useEffect(() => {
    if (!role) return;

    // const fetchMenuItems = async () => {
    //   try {
    //     const resp = await axios.get(`${baseURL}/menu/all`, {
    //       params: { role },
    //     });

    //     const mapped = resp.data.map((item) => ({
    //       ...item,
    //       icon: iconMap[item.icon] || Cpu,
    //     }));

    //     mapped.push({
    //       id: 999,
    //       label: "Log-Out",
    //       icon: LogOut,
    //       path: "/logout",
    //       color: "from-indigo-400 to-purple-500",
    //     });

    //     setMenuItems(mapped);
    //   } catch (error) {
    //     console.error("Failed to fetch menu items", error);
    //   }
    // };

    const fetchMenuItems = async () => {
  try {
    const resp = await axios.get(`${baseURL}/menu/all`, {
      params: { role },
    });

    let filtered = resp.data;

    if (role === "employee") {
      // ✅ Filter menu by viewPages
      filtered = resp.data.filter((item) => viewPages.includes(item.id));
    }

    const mapped = filtered.map((item) => ({
      ...item,
      icon: iconMap[item.icon] || Cpu,
    }));

    // Add logout button
    mapped.push({
      id: 999,
      label: "Log-Out",
      icon: LogOut,
      path: "/logout",
      color: "from-indigo-400 to-purple-500",
    });

    setMenuItems(mapped);
  } catch (error) {
    console.error("Failed to fetch menu items", error);
  }
};

    fetchMenuItems();
  }, [role, baseURL]);

  return (
    <div className="w-40 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 h-full overflow-y-auto relative">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-blue-500/10 to-purple-500/10 animate-pulse"></div>
      </div>

      <div className="flex flex-col items-center py-6 space-y-3 relative z-10">
        {menuItems.map((item) => {
          const isActive = activeItem === item.path;
          const Icon = item.icon;

          return (
            <div key={item.id} className="relative group">
              {/* Active indicator line */}
              <div
                className={`absolute -left-8 top-1/2 -translate-y-1/2 w-1.5 h-16 rounded-r-full transition-all duration-300 ${
                  isActive
                    ? `bg-gradient-to-b ${item.color} opacity-100 shadow-lg shadow-current`
                    : "bg-transparent opacity-0"
                }`}
              ></div>

              {/* Glowing background */}
              <div
                className={`absolute inset-0 rounded-xl transition-all duration-500 ${
                  isActive
                    ? `bg-gradient-to-br ${item.color} opacity-20 blur-sm scale-110`
                    : "opacity-0"
                }`}
              ></div>

              <button
                onClick={() => handleClick(item.path)}
                className={`relative w-[90px] h-16 flex flex-col items-center justify-center rounded-md text-white cursor-pointer transition-all duration-300 transform ${
                  isActive
                    ? `bg-gradient-to-br ${item.color} shadow-xl shadow-current/30 scale-105 border border-white/20`
                    : "hover:bg-slate-700/50 hover:scale-110 hover:shadow-lg hover:border hover:border-slate-600"
                } group-hover:rotate-1`}
              >
                <div
                  className={`transition-all duration-300 ${
                    isActive
                      ? "animate-bounce text-white drop-shadow-lg"
                      : "group-hover:scale-125 group-hover:text-blue-300"
                  }`}
                >
                  <Icon size={24} />
                </div>

                <span
                  className={`text-[11px] mt-2 text-center font-medium transition-all duration-300 ${
                    isActive
                      ? "text-white font-semibold tracking-wide"
                      : "text-slate-300 group-hover:text-white group-hover:font-semibold"
                  }`}
                >
                  {item.label}
                </span>

                {/* Button ripple effect */}
                <div className="absolute inset-0 rounded-xl overflow-hidden">
                  <div className="absolute inset-0 bg-white/20 rounded-xl scale-0 group-active:scale-100 transition-transform duration-200 ease-out"></div>
                </div>

                {/* Decorative pulse elements */}
                {isActive && (
                  <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute top-2 right-2 w-1 h-1 bg-white/60 rounded-full animate-ping"></div>
                    <div className="absolute bottom-3 left-3 w-0.5 h-0.5 bg-white/40 rounded-full animate-pulse delay-300"></div>
                    <div className="absolute top-4 left-2 w-0.5 h-0.5 bg-white/50 rounded-full animate-pulse delay-700"></div>
                  </div>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-slate-900 to-transparent"></div>
    </div>
  );
};

export default Sidebar;
