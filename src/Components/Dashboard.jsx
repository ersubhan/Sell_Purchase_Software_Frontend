import React, { useEffect, useState } from "react";
import { GiTwoCoins, GiReturnArrow } from "react-icons/gi";
import { FaShoppingCart } from "react-icons/fa";
import { MdInventory } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import SuperAdminDashboard from "./SuperAdminDashboard";
import ChartsSection from "./ChartsSection";
// ➡️ ADDED: Import the new EmployeeDashboard component
import EmployeeDashboard from "./EmployeeDashboard";

const cardData = [
  {
    title: "Sales",
    amount: "$5312.00",
    icon: <GiTwoCoins className="text-yellow-500 text-5xl" />,
  },
  {
    title: "Purchases",
    amount: "$2312.00",
    icon: <FaShoppingCart className="text-green-500 text-4xl" />,
  },
  {
    title: "Returns",
    amount: "$320.00",
    icon: <GiReturnArrow className="text-red-500 text-4xl" />,
  },
  {
    title: "Stock",
    amount: "1240 Units",
    icon: <MdInventory className="text-blue-500 text-4xl" />,
  },
];

const Dashboard = () => {
  const [role, setRole] = useState("");
  const [userId, setUserId] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const updateRoleState = () => {
      setRole(localStorage.getItem("role"));
      setUserId(localStorage.getItem("userId"));
    };

    updateRoleState();
    window.addEventListener("roleChange", updateRoleState);
    
    return () => {
      window.removeEventListener("roleChange", updateRoleState);
    };
  }, []);

  const handleBackToFirms = () => {
    const superadminId = localStorage.getItem("originalSuperAdminId");
    if (superadminId) {
      localStorage.setItem("role", "superadmin");
      localStorage.setItem("userId", superadminId);
      localStorage.removeItem("originalSuperAdminId");
      
      window.dispatchEvent(new Event("roleChange"));
      navigate("/");
    }
  };

  if (!role || !userId) {
    return <p className="p-4">Loading...</p>;
  }

  return (
    <div className="min-h-screen p-4">
      {/* 🔙 Back to SuperAdmin button if impersonating */}
      {role === "admin" && localStorage.getItem("originalSuperAdminId") && (
        <div className="flex justify-end mb-4">
          <button
            onClick={handleBackToFirms}
            className="inline-flex items-center gap-2 text-blue-600 border border-blue-600 hover:bg-blue-100 px-4 py-2 rounded transition"
          >
            ← Back to SuperAdmin
          </button>
        </div>
      )}

      {/* Conditional Rendering based on Role */}
      {role === "admin" ? (
        <section>
          {/* Admin Dashboard */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {cardData.map((card, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-5 bg-white rounded-lg shadow hover:shadow-md transition cursor-pointer"
              >
                <div className="text-blue-500 text-3xl">{card.icon}</div>
                <div className="text-right">
                  <h4 className="text-sm text-gray-500">{card.title}</h4>
                  <p className="text-xl font-bold text-gray-800">
                    {card.amount}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <ChartsSection />
        </section>
      ) : role === "superadmin" ? (
        <SuperAdminDashboard />
      // ➡️ ADDED: New condition for employee role
      ) : role === "employee" ? (
        <EmployeeDashboard />
      ) : (
        <p className="text-red-500 font-semibold">Unauthorized role</p>
      )}
    </div>
  );
};

export default Dashboard;