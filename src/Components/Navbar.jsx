import React, { useEffect, useRef, useState } from "react";
import { FiMenu } from "react-icons/fi";
import assets from "../assets/assets";
import { MdDashboard } from "react-icons/md";
import { FaUserAstronaut, FaBell } from "react-icons/fa";
import { IoSettings } from "react-icons/io5";
import { useNavigate } from "react-router-dom";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const role = localStorage.getItem("role");
  const username = localStorage.getItem("username");

  const handleLogout = () => {
    localStorage.clear();
    setShowProfileDropdown(false);
    navigate('/login');
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowProfileDropdown(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <nav className="bg-[#FFFFFF] shadow-md text-black flex items-center justify-between px-6 py-4">
      {/* Left: Menu & Logo */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="text-2xl focus:outline-none md:hidden"
          aria-label="Toggle menu"
        >
          <FiMenu />
        </button>
        <div className="flex items-center space-x-2">
          <MdDashboard className="text-4xl text-gray-800 hidden md:block cursor-pointer" />
          <div className="flex items-center">
            <img
              onClick={() => navigate('/')}
              src={assets.CompanyLogo}
              alt="Company Logo"
              className="h-14 w-30 object-cover"
            />
          </div>
        </div>
      </div>

      {/* Right: Icons */}
      <div className={`items-center lg:space-x-28 space-x-8 ${isOpen ? "flex" : "hidden"} md:flex`}>
        {/* ✅ Show Bell & Settings only for superadmin */}
        {role === "superadmin" && (
          <>
            <button
              className="relative focus:outline-none text-2xl transition-all duration-300 transform hover:scale-110 hover:text-gradient hover:ring-2 hover:ring-pink-500 hover:ring-opacity-50 rounded-full"
              aria-label="Notifications"
            >
              <FaBell />
              <span className="absolute top-0 right-0 inline-block w-2 h-2 bg-red-600 rounded-full"></span>
            </button>

            <button
              className="focus:outline-none text-2xl transition-all duration-300 transform hover:scale-110 hover:text-gradient hover:ring-2 hover:ring-pink-500 hover:ring-opacity-50 rounded-full"
              aria-label="Settings"
            >
              <IoSettings />
            </button>
          </>
        )}

        {/* Profile Icon + Username */}
        <div className="relative flex items-center space-x-2" ref={dropdownRef}>
          <button
            onClick={() => setShowProfileDropdown(!showProfileDropdown)}
            className="focus:outline-none text-2xl transition-all duration-300 transform hover:scale-110 hover:text-gradient hover:ring-2 hover:ring-pink-500 hover:ring-opacity-50 rounded-full mr-2"
            aria-label="User profile"
          >
            <FaUserAstronaut />
          </button>


          {username && (
            <span className="text-sm font-medium bg-blue-100 p-2 text-black hidden sm:inline border rounded-xl pl-2 border-red-600 capitalize">
              {username}
            </span>
          )}

          {showProfileDropdown && (
            <div className="absolute right-5 mt-24 w-40 bg-white border rounded-md shadow-lg z-50">
              <ul className="py-1">
                {/* ✅ Show "My Profile" only for superadmin */}
                {role === "superadmin" && (
                  <li className="px-4 py-2 text-center hover:bg-gray-100 cursor-pointer">
                    My Profile
                  </li>
                )}
                <li
                  onClick={handleLogout}
                  className="px-4 py-2 text-center hover:bg-gray-100 cursor-pointer"
                >
                  Logout
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
