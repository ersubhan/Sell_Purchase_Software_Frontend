import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import Pagination from "./Pagination";

const ListPurchaseParties = () => {
  const [parties, setParties] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingParty, setEditingParty] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // pagination logic
  const filteredParties = parties.filter((p) => {
    const term = searchTerm.toLowerCase();
    return (
      p.name.toLowerCase().includes(term) ||
      p.companyName?.toLowerCase().includes(term) ||
      p.mobile?.toLowerCase().includes(term) ||
      p.gstNumber?.toLowerCase().includes(term)
    );
  });

  const totalPages = Math.ceil(filteredParties.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentPurchaseParties = filteredParties.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  const baseURL = import.meta.env.VITE_BASE_URL;

  const fetchStates = async () => {
    try {
      const res = await axios.get(`${baseURL}/state/all`);
      setStates(res.data);
    } catch (err) {
      console.error("Failed to load states", err);
    }
  };

  const fetchCities = async () => {
    try {
      const allCities = [];
      for (const state of states) {
        const res = await axios.get(`${baseURL}/city/all/${state.id}`);
        allCities.push(...res.data);
      }
      setCities(allCities);
    } catch (err) {
      console.error("Failed to load cities", err);
    }
  };

  const fetchParties = async () => {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      setError("User not authenticated.");
      setParties([]);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const res = await axios.get(`${baseURL}/purchase-party/all`, {
        params: { userId },
      });
      const sorted = res.data.sort((a, b) => a.id - b.id);
      setParties(sorted);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Failed to load purchase parties.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStates();
    fetchParties();
  }, []);

  useEffect(() => {
    if (states.length > 0) fetchCities();
  }, [states]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this purchase party?"))
      return;
    try {
      await axios.delete(`${baseURL}/purchase-party/delete/${id}`);
      setParties((prev) => prev.filter((p) => p.id !== id));
      alert("Purchase party deleted successfully.");
    } catch (err) {
      console.error(err);
      alert("Failed to delete purchase party");
    }
  };

  const handleEdit = (id) => {
    const party = parties.find((p) => p.id === id);
    if (!party) return;
    setEditingParty({
      ...party,
      state: party.State?.id || "",
      city: party.City?.id || "",
    });
    setIsEditModalOpen(true);
  };

  const handleChange = (e) => {
    if (!editingParty) return;
    const { name, value } = e.target;
    setEditingParty((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editingParty) return;

    const {
      id,
      name,
      email,
      mobile,
      address,
      companyName,
      gstNumber,
      stateType,
      state,
      city,
    } = editingParty;
    const payload = {
      name,
      email,
      mobile,
      address,
      companyName,
      gstNumber,
      stateType,
      state,
      city,
    };

    try {
      await axios.put(`${baseURL}/purchase-party/edit/${id}`, payload);
      setParties((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...payload } : p))
      );
      alert("Purchase party updated successfully");
      setIsEditModalOpen(false);
      setEditingParty(null);
    } catch (err) {
      console.error(err);
      alert("Failed to update purchase party");
    }
  };

  const closeModal = () => {
    setIsEditModalOpen(false);
    setEditingParty(null);
  };

  if (loading) return <p>Loading purchase parties...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="max-w-6xl mx-auto mt-10 p-4 bg-white shadow-md rounded-md">
      <div className="flex flex-wrap items-center justify-between mb-4 border-b pb-4">
        {/* Show Entries */}
        <div className="flex items-center gap-2 mb-2 sm:mb-0">
          <label className="font-medium">Show</label>
          <select
            className="border px-2 py-1 rounded text-sm"
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(parseInt(e.target.value));
              setCurrentPage(1);
            }}
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
          <span className="text-sm">entries</span>
        </div>

        {/* Search */}
        <div className="flex items-center gap-2">
          <label htmlFor="search" className="font-medium whitespace-nowrap">
            Search:
          </label>
          <input
            id="search"
            type="text"
            placeholder="Search name, company, mobile, GST"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="border px-2 py-1 rounded w-full sm:w-64"
          />
        </div>
      </div>

      <table className="min-w-full table-auto border-collapse border border-gray-300 text-sm">
        <thead>
          <tr className="bg-gray-100">
            <th className="border px-2 whitespace-nowrap font-normal py-2 ">Sr. No.</th>
            <th className="border px-2 whitespace-nowrap font-normal py-2 ">Name</th>
            <th className="border px-2 whitespace-nowrap font-normal py-2 ">Email</th>
            <th className="border px-2 whitespace-nowrap font-normal py-2 ">Mobile</th>
            <th className="border px-2 whitespace-nowrap font-normal py-2 ">Company Name</th>
            <th className="border px-2 whitespace-nowrap font-normal py-2 ">GST Number</th>
            <th className="border px-2 whitespace-nowrap font-normal py-2 ">Address</th>
            <th className="border px-2 whitespace-nowrap font-normal py-2 ">City</th>
            <th className="border px-2 whitespace-nowrap font-normal py-2 ">State</th>
            <th className="border px-2 whitespace-nowrap font-normal py-2 ">Edit</th>
            <th className="border px-2 whitespace-nowrap font-normal py-2 ">Delete</th>
          </tr>
        </thead>
        <tbody>
          {currentPurchaseParties.length === 0 ? (
            <tr>
              <td colSpan="11" className="text-center py-4">
                No purchase parties found.
              </td>
            </tr>
          ) : (
            currentPurchaseParties.map((p, i) => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="border px-2 py-2 text-center">{indexOfFirstItem + i + 1}</td>
                <td className="border px-2 py-2 text-center">{p.name}</td>
                <td className="border px-2 py-2 text-center">{p.email}</td>
                <td className="border px-2 py-2 text-center">{p.mobile}</td>
                <td className="border px-2 py-2 text-center">{p.companyName}</td>
                <td className="border px-2 py-2 text-center">{p.gstNumber}</td>
                <td className="border px-2 py-2 text-center">{p.address}</td>
                <td className="border px-2 py-2 text-center">{p.City?.citynm}</td>
                <td className="border px-2 py-2 text-center">{p.State?.statename}</td>
                <td className="border px-2 py-2 text-center">
                  <button
                    onClick={() => handleEdit(p.id)}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    <FiEdit size={20} />
                  </button>
                </td>
                <td className="border px-4 py-2 text-center">
                  <button
                    onClick={() => handleDelete(p.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <FiTrash2 size={20} />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={(page) => setCurrentPage(page)}
        />
      )}

      {isEditModalOpen && editingParty && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-lg shadow-md w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4 text-center">
              Edit Purchase Party
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Same inputs as in AddPurchaseParty */}
              {/* Name, Email, Mobile, Company, GST, Address */}
              <input
                name="name"
                value={editingParty.name}
                onChange={handleChange}
                placeholder="Name"
                required
                className="w-full border px-3 py-2 rounded"
              />
              <input
                name="email"
                type="email"
                value={editingParty.email}
                onChange={handleChange}
                placeholder="Email"
                required
                className="w-full border px-3 py-2 rounded"
              />
              <input
                name="mobile"
                value={editingParty.mobile}
                onChange={handleChange}
                placeholder="Mobile"
                required
                className="w-full border px-3 py-2 rounded"
              />
              <input
                name="companyName"
                value={editingParty.companyName}
                onChange={handleChange}
                placeholder="Company Name"
                className="w-full border px-3 py-2 rounded"
              />
              <input
                name="gstNumber"
                value={editingParty.gstNumber}
                onChange={handleChange}
                placeholder="GST Number"
                className="w-full border px-3 py-2 rounded"
              />
              <textarea
                name="address"
                value={editingParty.address}
                onChange={handleChange}
                placeholder="Address"
                rows={2}
                className="w-full border px-3 py-2 rounded"
              ></textarea>

              {/* State / City dropdowns */}
              <select
                name="state"
                value={editingParty.state}
                onChange={(e) => {
                  handleChange(e);
                  setEditingParty((prev) => ({ ...prev, city: "" }));
                }}
                required
                className="w-full border px-3 py-2 rounded"
              >
                <option value="">Select State</option>
                {states.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.statename}
                  </option>
                ))}
              </select>
              <select
                name="city"
                value={editingParty.city}
                onChange={handleChange}
                required
                className="w-full border px-3 py-2 rounded"
              >
                <option value="">Select City</option>
                {editingParty.state ? (
                  cities
                    .filter((c) => c.stateId === Number(editingParty.state))
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.citynm}
                      </option>
                    ))
                ) : (
                  <option value="">Select a state first</option>
                )}
              </select>

              <div className="flex gap-4 mt-2">
                {["in_state", "out_of_state"].map((type) => (
                  <label key={type} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="stateType"
                      value={type}
                      checked={editingParty.stateType === type}
                      onChange={handleChange}
                    />
                    {type === "in_state" ? "In‑State" : "Out‑of‑State"}
                  </label>
                ))}
              </div>

              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ListPurchaseParties;
