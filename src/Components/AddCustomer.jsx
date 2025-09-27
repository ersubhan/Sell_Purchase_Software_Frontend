import React, { useState, useEffect } from "react";
import axios from "axios";

const AddCustomer = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    address: "",
    stateId: "",
    cityId: "",
    gstNumber: "",
    companyName: "",
    stateType: "in_state", // default selected
  });

  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(null);

  const baseURL = import.meta.env.VITE_BASE_URL;

  useEffect(() => {
    axios
      .get(`${baseURL}/state/all`)
      .then((res) => setStates(res.data))
      .catch((err) => console.error("Error fetching states:", err));
  }, []);

  useEffect(() => {
    if (formData.stateId) {
      axios
        .get(`${baseURL}/city/all/${formData.stateId}`)
        .then((res) => setCities(res.data))
        .catch((err) => {
          console.error("Error fetching cities:", err);
          setCities([]);
        });
    } else {
      setCities([]);
    }
  }, [formData.stateId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const userId = localStorage.getItem("userId"); // Fetch userId from localStorage
    if (!userId) {
      setIsSuccess(false);
      setMessage("❌ User not authenticated. Please log in again.");
      return;
    }

    const payload = {
      ...formData,
      state: formData.stateId,
      city: formData.cityId,
      userId: parseInt(userId, 10), // ✅ Include userId in payload (ensure it's a number)
    };

    // Remove unnecessary stateId/cityId keys before sending
    delete payload.stateId;
    delete payload.cityId;

    try {
      const response = await axios.post(`${baseURL}/customer/add`, payload);
      setIsSuccess(true);
      setMessage("✅ Customer added successfully!");
      alert("Customer added successfully!");
      setFormData({
        name: "",
        email: "",
        mobile: "",
        address: "",
        stateId: "",
        cityId: "",
        gstNumber: "",
        companyName: "",
        stateType: "in_state",
      });
      setCities([]);
    } catch (error) {
      setIsSuccess(false);
      setMessage(
        "❌ Failed to add customer: " +
          (error.response?.data?.message || error.message)
      );
    }
  };

  return (
    <div className="max-w-4xl mx-auto mt-10 p-6 bg-white shadow-md rounded-md">
      {message && (
        <div
          className={`mb-6 text-center font-medium ${
            isSuccess ? "text-green-600" : "text-red-600"
          }`}
        >
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Dropdowns */}
        <div className="mb-6 flex gap-8 border-b pb-4">
          <div className="w-1/2 flex items-center justify-between gap-4">
            <label className="w-32 text-left text-gray-700 font-medium">
              State:
            </label>
            <select
              name="stateId"
              value={formData.stateId}
              onChange={handleChange}
              required
              className="flex-1 px-2 py-1 border rounded-md text-start"
            >
              <option value="">Select State</option>
              {states.map((state) => (
                <option key={state.id} value={state.id}>
                  {state.statename}
                </option>
              ))}
            </select>
          </div>

          <div className="w-1/2 flex items-center justify-between gap-4">
            <label className="w-28 text-left text-gray-700 font-medium">
              City:
            </label>
            <select
              name="cityId"
              value={formData.cityId}
              onChange={handleChange}
              required
              disabled={!formData.stateId}
              className="flex-1 px-2 py-1 border rounded-md text-start"
            >
              <option value="">Select City</option>
              {cities.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.citynm}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Basic Details */}
        <div className="flex gap-8">
          <div className="w-1/2 space-y-6">
            <div className="flex items-center justify-between gap-4 pb-1">
              <label className="w-32 text-left">Name:</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter name"
                required
                className="flex-1 px-2 py-1 border rounded-md text-start"
              />
            </div>

            <div className="flex items-center justify-between gap-4 pb-1">
              <label className="w-32 text-left">Email:</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter email"
                required
                className="flex-1 px-2 py-1 border rounded-md text-start"
              />
            </div>

            <div className="flex items-center justify-between gap-4 pb-1">
              <label className="w-32 text-left whitespace-nowrap">
                GST Number:
              </label>
              <input
                type="text"
                name="gstNumber"
                value={formData.gstNumber}
                onChange={handleChange}
                placeholder="Enter GST number"
                className="flex-1 px-2 py-1 border rounded-md text-start"
              />
            </div>
          </div>

          <div className="w-1/2 space-y-6">
            <div className="flex items-center justify-between gap-4 pb-1">
              <label className="w-32 text-left whitespace-nowrap">
                Mobile Number:
              </label>
              <input
                type="tel"
                name="mobile"
                value={formData.mobile}
                onChange={handleChange}
                placeholder="Enter mobile number"
                required
                className="flex-1 px-2 py-1 border rounded-md text-start"
              />
            </div>

            <div className="flex items-center justify-between gap-4 pb-1">
              <label className="w-32 text-left whitespace-nowrap">
                Company Name:
              </label>
              <input
                type="text"
                name="companyName"
                value={formData.companyName}
                onChange={handleChange}
                placeholder="Enter company name"
                className="flex-1 px-2 py-1 border rounded-md text-start"
              />
            </div>

            <div className="flex items-center justify-between gap-4 pb-1">
              <label className="w-32 text-left">State Type:</label>
              <div className="flex gap-4 p-1 flex-1 justify-end">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="stateType"
                    value="in_state"
                    checked={formData.stateType === "in_state"}
                    onChange={handleChange}
                  />
                  In-State
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="stateType"
                    value="out_of_state"
                    checked={formData.stateType === "out_of_state"}
                    onChange={handleChange}
                  />
                  Out-of-State
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Address */}
        <div className="mb-6 mt-6 flex items-start justify-between gap-4">
          <label className="w-32 text-left mt-1">Address:</label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder="Enter address"
            required
            rows={3}
            className="flex-1 px-2 py-1 border rounded-md resize-none text-start"
          ></textarea>
        </div>

        {/* Submit Button */}
        <div className="flex justify-center">
          <button
            type="submit"
            className="mt-4 px-32 bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition"
          >
            Add Customer
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddCustomer;
