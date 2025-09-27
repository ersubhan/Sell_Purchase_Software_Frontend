import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import Pagination from "./Pagination";

const AdvSettlementMaster = () => {
  const [settlements, setSettlements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingSettlement, setEditingSettlement] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [filterType, setFilterType] = useState("All");

  const baseURL = import.meta.env.VITE_BASE_URL;

  // Fetch user-specific settlements
  const fetchSettlements = async () => {
    try {
      setLoading(true);
      const userId = localStorage.getItem("userId");
      if (!userId) {
        setError("User not logged in.");
        setSettlements([]);
        setLoading(false);
        return;
      }

      const res = await axios.get(`${baseURL}/advance-settlements/all`, {
        params: { userId },
      });

      setSettlements(res.data.sort((a, b) => a.id - b.id));
      setError("");
    } catch (err) {
      console.error("Error fetching settlements:", err);
      setError("Failed to load settlements.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettlements();
  }, []);

  const filtered = settlements.filter((s) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      s.settlementNumber.toLowerCase().includes(term) ||
      s.firm?.firmName?.toLowerCase().includes(term) ||
      s.billDetails?.customerName?.toLowerCase().includes(term);

    const matchesType =
      filterType === "All" ||
      s.billType.toLowerCase() === filterType.toLowerCase();

    return matchesSearch && matchesType;
  });

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const idxLast = currentPage * itemsPerPage;
  const idxFirst = idxLast - itemsPerPage;
  const currentItems = filtered.slice(idxFirst, idxLast);

  const handleEdit = (id) => {
    const rec = settlements.find((s) => s.id === id);
    if (!rec) return;
    setEditingSettlement({ ...rec });
    setIsEditModalOpen(true);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditingSettlement((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(
        `${baseURL}/advance-settlements/update/${editingSettlement.id}`,
        editingSettlement
      );
      setSettlements((prev) =>
        prev.map((s) =>
          s.id === editingSettlement.id ? { ...s, ...editingSettlement } : s
        )
      );
      alert("Settlement updated successfully");
      setIsEditModalOpen(false);
      setEditingSettlement(null);
    } catch (err) {
      console.error("Error updating settlement:", err);
      alert("Failed to update settlement");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this settlement?")) return;
    try {
      await axios.delete(`${baseURL}/advance-settlements/delete/${id}`);
      setSettlements((prev) => prev.filter((s) => s.id !== id));
      alert("Deleted successfully");
    } catch (err) {
      console.error("Error deleting settlement:", err);
      alert("Failed to delete settlement");
    }
  };

  const closeModal = () => {
    setIsEditModalOpen(false);
    setEditingSettlement(null);
  };

  if (loading) return <p>Loading settlements…</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="max-w-6xl mx-auto mt-10 p-4 bg-white shadow-md rounded-md">
      {/* Top controls */}
      <div className="flex flex-wrap items-center justify-between mb-4 border-b pb-4">
        {/* show entries  */}
        <div className="flex items-center gap-2">
          <label>Show</label>
          <select
            className="border px-2 py-1 rounded text-sm"
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(parseInt(e.target.value));
              setCurrentPage(1);
            }}
          >
            {[10, 25, 50, 100].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          <span className="text-sm">entries</span>
        </div>
        {/* search bar  */}
        <div className="flex items-center gap-2">
          <label htmlFor="search" className="font-medium">
            Search :
          </label>
          <input
            id="search"
            type="text"
            placeholder="Settlement No or firm or customer"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="border px-2 py-1 rounded w-full sm:w-64 text-sm"
          />
        </div>
        {/* bill type  */}
        <div className="flex items-center gap-2">
          <label htmlFor="typeFilter">Type :</label>
          <select
            id="typeFilter"
            className="border px-2 py-1 rounded text-sm"
            value={filterType}
            onChange={(e) => {
              setFilterType(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="All">All</option>
            <option value="Sale">Sale</option>
            <option value="Purchase">Purchase</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-gray-300 rounded text-sm">
        <table className="min-w-full table-auto border-collapse border border-gray-300 text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-3 py-2 whitespace-nowrap font-normal">Sr. No.</th>
              <th className="border px-3 py-2 whitespace-nowrap font-normal">Date</th>
              <th className="border px-3 py-2 whitespace-nowrap font-normal">Settlement Number</th>
              <th className="border px-3 py-2 whitespace-nowrap font-normal">Bill Type</th>
              <th className="border px-3 py-2 whitespace-nowrap font-normal">Customer</th>
              <th className="border px-3 py-2 whitespace-nowrap font-normal">Firm</th>
              <th className="border px-3 py-2 whitespace-nowrap font-normal">Advance</th>
              <th className="border px-3 py-2 whitespace-nowrap font-normal">Receipt No.</th>
              <th className="border px-3 py-2 whitespace-nowrap font-normal">Edit</th>
              <th className="border px-3 py-2 whitespace-nowrap font-normal">Delete</th>
            </tr>
          </thead>
          <tbody>
            {currentItems.length === 0 ? (
              <tr>
                <td colSpan="10" className="text-center py-4">
                  No settlements found.
                </td>
              </tr>
            ) : (
              currentItems.map((s, idx) => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="border px-3 py-2 text-center">{idxFirst + idx + 1}</td>
                  <td className="border px-3 py-2 text-center">{s.date}</td>
                  <td className="border px-3 py-2 text-center">{s.settlementNumber}</td>
                  <td className="border px-3 py-2 text-center">{s.billType}</td>
                  <td className="border px-3 py-2 text-center">
                    {s.billDetails?.customerName}
                  </td>
                  <td className="border px-3 py-2 text-center">{s.firm?.firmName}</td>
                  <td className="border px-3 py-2 text-center">{s.advanceAmount}</td>
                  <td className="border px-3 py-2 text-center">
                    {s.billDetails?.receiptNumber}
                  </td>
                  <td className="border px-3 py-2 text-center">
                    <button
                      onClick={() => handleEdit(s.id)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <FiEdit size={18} />
                    </button>
                  </td>
                  <td className="border px-3 py-2 text-center">
                    <button
                      onClick={() => handleDelete(s.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <FiTrash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={(p) => setCurrentPage(p)}
        />
      )}

      {/* Edit Modal */}
      {isEditModalOpen && editingSettlement && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-lg shadow-md w-full max-w-md relative">
            {/* Close Icon (top-right) */}
            <button
              onClick={closeModal}
              className="absolute top-2 right-3 text-gray-500 hover:text-red-500 text-3xl focus:outline-none"
            >
              &times;
            </button>

            <h2 className="text-xl font-semibold mb-4 text-center">
              Edit Advance Settlement
            </h2>

            <form onSubmit={handleEditSubmit} className="space-y-4 text-sm">
              {/* Settlement Number (read-only) */}
              <div className="flex items-center gap-2">
                <label className="w-40">Settlement Number :</label>
                <input
                  type="text"
                  value={editingSettlement.settlementNumber}
                  disabled
                  className="flex-1 border px-3 py-2 rounded bg-green-200 cursor-not-allowed"
                />
              </div>

              {/* Bill Type (read-only) */}
              <div className="flex items-center gap-2">
                <label className="w-40">Bill Type :</label>
                <input
                  type="text"
                  value={editingSettlement.billType}
                  disabled
                  className="flex-1 border px-3 py-2 rounded bg-green-200 cursor-not-allowed"
                />
              </div>

              {/* Editable Date */}
              <div className="flex items-center gap-2">
                <label htmlFor="date" className="w-40">
                  Date :
                </label>
                <input
                  type="date"
                  id="date"
                  name="date"
                  value={editingSettlement.date?.split("T")[0] || ""}
                  onChange={handleEditChange}
                  required
                  className="flex-1 border px-3 py-2 rounded"
                />
              </div>

              {/* Editable Advance Amount */}
              <div className="flex items-center gap-2">
                <label htmlFor="advanceAmount" className="w-40">
                  Advance Amount :
                </label>
                <input
                  type="number"
                  id="advanceAmount"
                  name="advanceAmount"
                  value={editingSettlement.advanceAmount}
                  onChange={handleEditChange}
                  required
                  min="0"
                  className="flex-1 border px-3 py-2 rounded"
                />
              </div>

              {/* Save button only */}
              <div className="flex justify-center mt-6">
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

export default AdvSettlementMaster;
