import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiEye } from "react-icons/fi";

const ChallanMaster = () => {
  const [challans, setChallans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ✅ New state variables for filter, pagination, search
  const [searchTerm, setSearchTerm] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [billTypeFilter, setBillTypeFilter] = useState("All"); // Auto / Manual / All

  const baseURL = import.meta.env.VITE_BASE_URL;
  const userId = localStorage.getItem("userId");

  useEffect(() => {
    if (!userId) {
      setError("User not logged in.");
      setLoading(false);
      return;
    }

    const fetchChallans = async () => {
      try {
        const res = await axios.get(`${baseURL}/challan-entry/all`, {
          params: { userId },
        });
        setChallans(res.data);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch challan data.");
      } finally {
        setLoading(false);
      }
    };

    fetchChallans();
  }, [userId]);

  const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString("en-IN");

  const handleView = (challan) => {
    localStorage.setItem("challanDataView", JSON.stringify(challan));
    window.open(
      "/challan-entry-preview",
      "_blank",
      "width=900,height=700,scrollbars=yes,resizable=yes"
    );
  };

  // ✅ Filter & Search Logic
  const filteredChallans = challans.filter((c) => {
    const search = searchTerm.toLowerCase();
    const matchesSearch =
      c.billNumber.toLowerCase().includes(search) ||
      c.Firm?.firmName?.toLowerCase().includes(search) ||
      c.Customer?.name?.toLowerCase().includes(search);

    const getBillTypeFromNumber = (billNumber) => {
      if (!billNumber) return "";
      if (billNumber.toLowerCase().startsWith("auto")) return "Auto";
      if (billNumber.toLowerCase().startsWith("manu")) return "Manual";
      return "";
    };

    const matchesBillType =
      billTypeFilter === "All" ||
      getBillTypeFromNumber(c.billNumber) === billTypeFilter;

    return matchesSearch && matchesBillType;
  });

  // ✅ Pagination Logic
  const totalPages = Math.ceil(filteredChallans.length / itemsPerPage);
  const idxLast = currentPage * itemsPerPage;
  const idxFirst = idxLast - itemsPerPage;
  const currentItems = filteredChallans.slice(idxFirst, idxLast);

  if (loading) return <p>Loading challan data...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="max-w-6xl mx-auto mt-10 p-6 bg-white shadow rounded">
      {/* ✅ Top Controls */}
      <div className="flex flex-wrap items-center justify-between mb-4 border-b pb-4">
        {/* Show entries */}
        <div className="flex items-center gap-2 mb-2">
          <label className="text-sm">Show</label>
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

        {/* Search */}
        <div className="flex items-center gap-2 mb-2">
          <label htmlFor="search" className="text-sm font-medium">
            Search:
          </label>
          <input
            id="search"
            type="text"
            placeholder="Challan No, Firm, Party"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="border px-2 py-1 rounded w-64 text-sm"
          />
        </div>

        {/* Bill Type Filter */}
        <div className="flex items-center gap-2 mb-2">
          <label htmlFor="billTypeFilter" className="text-sm font-medium">
            Bill Type:
          </label>
          <select
            id="billTypeFilter"
            value={billTypeFilter}
            onChange={(e) => {
              setBillTypeFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="border px-4 py-1 rounded text-sm"
          >
            <option value="All">All</option>
            <option value="Auto">Auto</option>
            <option value="Manual">Manual</option>
          </select>
        </div>
      </div>

      {/* ✅ Table */}
      <table className="w-full table-auto border text-sm">
        <thead className="bg-gray-100">
          <tr>
            <th className="border px-4 py-2 font-normal">Sr. No.</th>
            <th className="border px-4 py-2 font-normal">Challan No</th>
            <th className="border px-4 py-2 font-normal">Date</th>
            <th className="border px-4 py-2 font-normal">Firm</th>
            <th className="border px-4 py-2 font-normal">Party</th>
            <th className="border px-4 py-2 font-normal">GST</th>
            <th className="border px-4 py-2 font-normal">Total (₹)</th>
            <th className="border px-4 py-2 font-normal">View</th>
          </tr>
        </thead>
        <tbody>
          {currentItems.length === 0 ? (
            <tr>
              <td colSpan="8" className="text-center py-4">
                No challans found.
              </td>
            </tr>
          ) : (
            currentItems.map((challan, index) => (
              <tr key={challan.id} className="hover:bg-gray-50">
                <td className="border px-4 py-2 text-center">
                  {idxFirst + index + 1}
                </td>
                <td className="border px-4 py-2 text-center">
                  {challan.billNumber}
                </td>
                <td className="border px-4 py-2 text-center">
                  {formatDate(challan.date)}
                </td>
                <td className="border px-4 py-2 text-center">
                  {challan.Firm?.firmName}
                </td>
                <td className="border px-4 py-2 text-center">
                  {challan.Customer?.name}
                </td>
                <td className="border px-4 py-2 text-center">
                  {challan.isGstApplicable ? "Yes" : "No"}
                </td>
                <td className="border px-4 py-2 text-center">
                  {challan.grandTotal} ₹
                </td>
                <td className="border px-4 py-2 text-center">
                  <button
                    onClick={() => handleView(challan)}
                    className="text-blue-600 hover:text-blue-800"
                    title="View Details"
                  >
                    <FiEye size={18} />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* ✅ Pagination Footer */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-4 gap-2 text-sm">
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i + 1}
              onClick={() => setCurrentPage(i + 1)}
              className={`px-3 py-1 border rounded ${
                currentPage === i + 1
                  ? "bg-blue-600 text-white"
                  : "hover:bg-gray-200"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChallanMaster;
