// EmployeeDashboard.js
import React, { useEffect, useState } from "react";

const EmployeeDashboard = () => {
  const [employeeName, setEmployeeName] = useState("");

  useEffect(() => {
    // ➡️ Get the employee's name from localStorage
    const storedName = localStorage.getItem("username"); 
    setEmployeeName(storedName);
  }, []);

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="bg-white p-8 rounded-lg shadow-lg">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">
          Hello, {employeeName}! 👋
        </h1>
        <p className="text-xl text-gray-600 mb-6">
          Welcome to your Employee dashboard.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Example card for employee tasks */}
          <div className="p-6 bg-blue-500 text-white rounded-lg shadow-md">
            <h2 className="text-2xl font-semibold mb-2">My Tasks</h2>
            <p>You have 5 pending tasks to complete.</p>
          </div>
          
          {/* Example card for employee metrics */}
          <div className="p-6 bg-green-500 text-white rounded-lg shadow-md">
            <h2 className="text-2xl font-semibold mb-2">Performance</h2>
            <p>Your sales target for this month is 15% complete.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;