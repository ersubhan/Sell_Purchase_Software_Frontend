import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom"; // Step 2: Import useNavigate
import assets from "../assets/assets";

const SuperAdminDashboard = () => {
  const [firms, setFirms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const baseURL = import.meta.env.VITE_BASE_URL;
  const imageBaseURL = import.meta.env.VITE_IMAGE_BASE_URL;
  const navigate = useNavigate(); // Step 2: Initialize navigate

  useEffect(() => {
    const fetchFirms = async () => {
      try {
        const response = await axios.get(`${baseURL}/firm/all`);
        setFirms(response.data);
      } catch (err) {
        console.error("Error fetching firms:", err);
        setError("Failed to load firm data.");
      } finally {
        setLoading(false);
      }
    };

    fetchFirms();
  }, []);

  // Step 2: Click handler function
  const handleFirmClick = (firm) => {
    const currentRole = localStorage.getItem("role");
    const currentUserId = localStorage.getItem("userId");

    // Store original superadmin info if not already stored
    if (
      currentRole === "superadmin" &&
      !localStorage.getItem("originalSuperAdminId")
    ) {
      localStorage.setItem("originalSuperAdminId", currentUserId);
    }

    // Switch to admin view for selected firm
    localStorage.setItem("userId", firm.userId);
    localStorage.setItem("role", "admin");

    // 🔄 Dispatch custom event
    window.dispatchEvent(new Event("roleChange"));

    navigate("/");
  };

  if (loading) return <p className="p-4">Loading firms...</p>;
  if (error) return <p className="p-4 text-red-600">{error}</p>;

  return (
    <div className="p-1 min-h-screen">
      <div className="bg-white p-2 rounded shadow-md">
        <h1 className="text-2xl font-semibold text-center text-red-600">
          Admin Master Details
        </h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-5">
        {firms.map((firm) => (
          <div
            key={firm.id}
            className="bg-white shadow-md rounded-md p-4 hover:shadow-xl transition-shadow duration-200 text-center cursor-pointer flex flex-col items-center h-[200px]"
            onClick={() => handleFirmClick(firm)} // Step 2: Add onClick handler here
          >
            <div className="w-56 h-36 mb-2">
              {firm.firmLogo ? (
                <img
                  src={`${imageBaseURL}/firm/${firm.firmLogo}`}
                  alt={firm.firmName}
                  className="w-full h-full object-full rounded-lg"
                />
              ) : (
                <div className="w-full h-full bg-gray-100 flex items-center justify-center rounded-lg">
                  <img
                    src={assets.FirmDummyImg1}
                    alt="Default Logo"
                    className="w-10 h-10"
                  />
                </div>
              )}
            </div>
            <h2 className="text-base font-semibold text-gray-800 text-center break-words">
              {firm.firmName}
            </h2>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
