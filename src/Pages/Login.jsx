import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import assets from "../assets/assets";
import { jwtDecode } from "jwt-decode";

const baseURL = import.meta.env.VITE_BASE_URL;

const Login = () => {
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [isEmployeeLogin, setIsEmployeeLogin] = useState(false); // toggle flag
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  // Clear timeout if component unmounts
  useEffect(() => {
    return () => {
      if (window.logoutTimer) clearTimeout(window.logoutTimer);
    };
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    const loginUrl = isEmployeeLogin
      ? `${baseURL}/employee/login`
      : `${baseURL}/users/login`;

    try {
      const response = await fetch(loginUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Login failed");
        setLoading(false);
        return;
      }

      setSuccess(true);
      setLoading(false);

      // Save token and user data
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role);
      localStorage.setItem("userId", data.userId);
      localStorage.setItem("username", data.username);

      // ✅ Save employee viewPages if available
      if (data.role === "employee" && data.viewPages) {
        localStorage.setItem("viewPages", JSON.stringify(data.viewPages));
      }

      // Decode token to get expiration time
      const decoded = jwtDecode(data.token);

      // Calculate how much time until the token expires (in milliseconds)
      const expiresIn = decoded.exp * 1000 - Date.now();

      // Clear previous timer if any
      if (window.logoutTimer) clearTimeout(window.logoutTimer);

      // Set timeout to auto-logout after expiration
      window.logoutTimer = setTimeout(() => {
        localStorage.clear();
        navigate("/login");
        alert("Session expired. Please Log In Again.");
      }, expiresIn);

      navigate("/"); // navigate to homepage after login
    } catch (err) {
      setError("Server error, please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-gray-50">
      {/* Left side image for large screens */}
      <div className="hidden lg:block lg:w-2/3">
        <img
          src={assets.LoginImg}
          alt="Login Visual"
          className="w-full h-screen object-cover"
        />
      </div>

      {/* Right side form */}
      <div className="flex items-center justify-center lg:w-1/3 p-8">
        <div className="p-10 w-full max-w-md">
          <h2 className="text-3xl font-semibold mb-8 text-center text-gray-800">
            {isEmployeeLogin ? "Employee Login" : "Admin Login"}
          </h2>

          {/* Toggle Employee Login */}
          <div className="mb-6 text-center">
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isEmployeeLogin}
                onChange={() => setIsEmployeeLogin(!isEmployeeLogin)}
                className="sr-only peer"
                disabled={loading || success}
              />
              {/* Switch container */}
              <div
                className={`w-12 h-6 rounded-full transition-all relative ${
                  isEmployeeLogin ? "bg-green-500" : "bg-blue-500"
                }`}
              >
                {/* Knob */}
                <div
                  className={`absolute top-[2px] left-[2px] h-5 w-5 rounded-full border border-gray-300 transition-all ${
                    isEmployeeLogin
                      ? "translate-x-6 bg-white"
                      : "translate-x-0 bg-white"
                  }`}
                ></div>
              </div>
              {/* Active label */}
              {/* <span className="ml-3 text-gray-700 font-medium">
                {isEmployeeLogin ? "Employee Login" : "Admin Login"}
              </span> */}
            </label>
          </div>

          {success && (
            <div className="mb-4 p-4 text-green-700 bg-green-100 rounded text-center font-medium">
              Login successful!
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 text-red-700 bg-red-100 rounded text-center font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Username */}
            <div className="relative">
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                disabled={loading || success}
                required
                className="peer placeholder-transparent w-full border border-gray-300 rounded-md px-4 py-3 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Username"
                autoComplete="username"
              />
              <label
                htmlFor="username"
                className="absolute left-4 top-3 text-gray-500 text-sm transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-400 peer-focus:top-1 peer-focus:text-sm peer-focus:text-indigo-600"
              >
                Username
              </label>
            </div>

            {/* Password */}
            <div className="relative">
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                disabled={loading || success}
                required
                className="peer placeholder-transparent w-full border border-gray-300 rounded-md px-4 py-3 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Password"
                autoComplete="current-password"
              />
              <label
                htmlFor="password"
                className="absolute left-4 top-3 text-gray-500 text-sm transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-400 peer-focus:top-1 peer-focus:text-sm peer-focus:text-indigo-600"
              >
                Password
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || success}
              className={`w-full py-3 rounded-md text-white font-semibold transition ${
                loading
                  ? "bg-indigo-400 cursor-not-allowed"
                  : "bg-indigo-600 hover:bg-indigo-700"
              } flex justify-center items-center`}
            >
              {loading && (
                <svg
                  className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                  ></path>
                </svg>
              )}
              {loading ? "Logging in..." : "Log In"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
