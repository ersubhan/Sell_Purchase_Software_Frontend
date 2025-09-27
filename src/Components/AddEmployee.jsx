import React, { useState, useEffect } from "react";
import Select from "react-select";
import axios from "axios";

const AddEmployee = () => {
  const baseURL = import.meta.env.VITE_BASE_URL;
  const userId = localStorage.getItem("userId");

  // Form fields
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [image, setImage] = useState(null);
  const [firmOptions, setFirmOptions] = useState([]);
  const [selectedFirm, setSelectedFirm] = useState(null);
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");

  // View Pages (Menu Items)
  const [viewPageOptions, setViewPageOptions] = useState([]);
  const [viewPages, setViewPages] = useState([]);

  // Fetch Firm Options on mount
  useEffect(() => {
    const fetchFirms = async () => {
      try {
        const res = await axios.get(`${baseURL}/firm/all`, {
          params: { userId },
        });
        const formatted = res.data.map((firm) => ({
          value: firm.id,
          label: firm.firmName,
        }));
        setFirmOptions(formatted);
      } catch (err) {
        console.error("Error fetching firms:", err);
      }
    };

    fetchFirms();
  }, [baseURL, userId]);

  // Fetch Menu Items (View Pages)
useEffect(() => {
  const fetchMenuItems = async () => {
    try {
      const role = localStorage.getItem("role");
      const res = await axios.get(`${baseURL}/menu/all`, {
        params: { role },
      });

      const options = res.data.map((item) => ({
        value: item.id,
        label: item.label,
        path: item.path
      }));

      setViewPageOptions(options);
    } catch (err) {
      console.error("Error fetching menu items:", err);
    }
  };

  fetchMenuItems();
}, [baseURL]);


  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !name ||
      !contact ||
      !email ||
      !address ||
      !selectedFirm ||
      !userName ||
      !password
    ) {
      alert("Please fill all required fields.");
      return;
    }

    const formData = new FormData();
    formData.append("name", name);
    formData.append("contact", contact);
    formData.append("email", email);
    formData.append("address", address);
    formData.append("firmId", selectedFirm);
    formData.append("userName", userName);
    formData.append("password", password);
    formData.append("userId", userId);
    formData.append("viewPages", JSON.stringify(viewPages)); // Sending selected pages
    if (image) formData.append("image", image);

    try {
      const res = await axios.post(`${baseURL}/employee/add`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (res.status === 201) {
        alert("✅ Employee added successfully!");
        setName("");
        setContact("");
        setEmail("");
        setAddress("");
        setImage(null);
        setSelectedFirm(null);
        setUserName("");
        setPassword("");
        setViewPages([]);
      } else {
        alert("❌ Failed to add employee.");
      }
    } catch (error) {
      console.error("Error adding employee:", error);
      alert("❌ Error adding employee.");
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-5 bg-white rounded shadow">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Name & Contact */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-14">
          <div className="flex items-center gap-4">
            <label className="block mb-1 w-24">Name:</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border px-3 py-2 rounded"
              required
            />
          </div>

          <div className="flex items-center gap-4">
            <label className="block mb-1 w-24">Contact:</label>
            <input
              type="tel"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              className="w-full border px-3 py-2 rounded"
              required
            />
          </div>
        </div>

        {/* Email & Address */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-14">
          <div className="flex items-center gap-4">
            <label className="block mb-1 w-24">Email:</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border px-3 py-2 rounded"
              required
            />
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <label className="block mb-1 sm:mb-0 whitespace-nowrap w-24">
              Address:
            </label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              rows={2}
              className="w-full border px-3 py-2 rounded resize-none"
              required
            />
          </div>
        </div>

        {/* Username & Password */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-14">
          <div className="flex items-center gap-4">
            <label className="block mb-1 whitespace-nowrap w-24">
              UserName:
            </label>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="w-full border px-3 py-2 rounded"
              required
            />
          </div>

          <div className="flex items-center gap-4">
            <label className="block mb-1 whitespace-nowrap w-24">
              Password:
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border px-3 py-2 rounded"
              required
            />
          </div>
        </div>

        {/* Firm & View Pages */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-14">
          <div className="flex items-center gap-4">
            <label className="block mb-1 whitespace-nowrap w-24">
              Firm Name:
            </label>
            <Select
              className="w-full"
              options={firmOptions}
              value={firmOptions.find((firm) => firm.value === selectedFirm)}
              onChange={(opt) => setSelectedFirm(opt?.value || null)}
              placeholder="Select firm"
              isClearable
            />
          </div>

          <div className="flex items-center gap-4">
            <label className="block mb-1 whitespace-nowrap w-24">
              View Pages:
            </label>
            <Select
              className="w-full"
              options={viewPageOptions}
              isMulti
              value={viewPageOptions.filter((opt) =>
                viewPages.includes(opt.value)
              )}
              onChange={(selected) =>
                setViewPages(selected.map((opt) => opt.value))
              }
              placeholder="Select pages"
              isClearable={false}
            />
          </div>
        </div>

        {/* Image Upload */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-14">
          <div className="flex items-center gap-4">
            <label className="block mb-1 w-24">Image:</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImage(e.target.files[0])}
              className="w-full"
            />
          </div>
        </div>

        <div className="text-center pt-4">
          <button
            type="submit"
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
          >
            Submit
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddEmployee;
