import React, { useEffect, useState } from "react";
import axios from "axios";
import Select from "react-select";
import { FiEye } from "react-icons/fi";
import Pagination from "./Pagination";

const PurchaseReport = () => {
  const [purchases, setPurchases] = useState([]);
  const [productsMap, setProductsMap] = useState({});
  const [partiesMap, setPartiesMap] = useState({});
  const [firmsMap, setFirmsMap] = useState({});
  const [firms, setFirms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFirm, setSelectedFirm] = useState(null);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const baseURL = import.meta.env.VITE_BASE_URL;
  const userId = localStorage.getItem("userId");

  useEffect(() => {
    if (!userId) {
      setError("User not logged in.");
      setLoading(false);
      return;
    }
    fetchAll();
  }, [userId]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [purRes, prodRes, partyRes, firmRes] = await Promise.all([
        axios.get(`${baseURL}/purchase/get-bill`, { params: { userId } }),
        axios.get(`${baseURL}/product/all`, { params: { userId } }),
        axios.get(`${baseURL}/purchase-party/all`, { params: { userId } }),
        axios.get(`${baseURL}/firm/all`, { params: { userId } }),
      ]);

      setPurchases(purRes.data.sort((a, b) => a.id - b.id));

      const prodMap = {};
      prodRes.data.forEach((p) => (prodMap[p.id] = p.productName));
      setProductsMap(prodMap);

      const partyMap = {};
      partyRes.data.forEach((p) => (partyMap[p.id] = p.name));
      setPartiesMap(partyMap);

      const firmMap = {};
      firmRes.data.forEach((f) => (firmMap[f.id] = f.firmName));
      setFirmsMap(firmMap);
      setFirms(firmRes.data);
    } catch (err) {
      console.error(err);
      setError("Failed to load purchase data.");
    } finally {
      setLoading(false);
    }
  };

  const firmOptions = firms.map((f) => ({ value: f.id, label: f.firmName }));

  const filteredPurchases = purchases.filter((p) => {
    if (!fromDate || !toDate || !selectedFirm) return false;
    const d = new Date(p.date);
    const fromOK = d >= new Date(fromDate);
    const toOK = d <= new Date(toDate);
    const firmOK = p.firmId === selectedFirm;
    const term = searchTerm.toLowerCase();
    const match = [partiesMap[p.purchasePartyId], p.invoiceNumber].some((field) =>
      field?.toLowerCase().includes(term)
    );
    return fromOK && toOK && firmOK && match;
  });

  const allProductRows = filteredPurchases.flatMap((purchase) =>
    purchase.PurchaseItems?.map((item) => ({
      purchase,
      item,
    }))
  );

  const totalPages = Math.ceil(allProductRows.length / itemsPerPage);
  const paginatedProducts = allProductRows.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const formatDate = (str) => new Date(str).toLocaleDateString("en-IN");

  const handleView = (purchase, item) => {
    const dataToStore = {
      purchase,
      item,
      productsMap,
    };
    localStorage.setItem("purchaseDetailData", JSON.stringify(dataToStore));
    window.open("/purchase-detail", "_blank");
  };

  if (loading) return <p>Loading purchase data...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="max-w-6xl mx-auto mt-10 p-6 bg-white shadow-md rounded-md">
      {/* Filters */}
      <div className="flex justify-around mb-10 border-b pb-6 flex-wrap gap-4">
        <div className="flex items-center gap-2">
          <label className="font-medium">From Date:</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="border px-2 py-1 rounded"
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="font-medium">To Date:</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="border px-2 py-1 rounded"
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="block font-semibold mb-1">Firm:</label>
          <div className="w-64">
            <Select
              value={firmOptions.find((opt) => opt.value === selectedFirm) || null}
              onChange={(selected) => {
                setSelectedFirm(selected?.value || null);
                setCurrentPage(1);
              }}
              options={firmOptions}
              placeholder="Search and select firm"
              isClearable
            />
          </div>
        </div>
      </div>

      {/* Search & Pagination Controls */}
      <div className="flex flex-wrap items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <label className="block font-medium">Show</label>
          <select
            className="border px-1 py-1 rounded text-sm"
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(parseInt(e.target.value));
              setCurrentPage(1);
            }}
          >
            {[10, 25, 50, 100].map((num) => (
              <option key={num} value={num}>{num}</option>
            ))}
          </select>
          <span className="text-sm">entries</span>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Search party or invoice"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border px-2 py-1 text-sm rounded"
          />
          <button
            onClick={() => setCurrentPage(1)}
            className="bg-blue-600 text-white px-2 py-1 text-xs rounded hover:bg-blue-700"
          >
            Search
          </button>
        </div>
      </div>

      {/* Table */}
      <table className="min-w-full table-auto border border-gray-300 text-sm">
        <thead className="bg-gray-100">
          <tr>
            <th className="border px-4 py-2 font-medium">Sr. No.</th>
            <th className="border px-4 py-2 font-medium">Product Name</th>
            <th className="border px-4 py-2 font-medium">Date</th>
            <th className="border px-4 py-2 font-medium">Quantity</th>
            <th className="border px-4 py-2 font-medium">Firm</th>
            <th className="border px-4 py-2 font-medium">Party Name</th>
            <th className="border px-4 py-2 font-medium">Total ₹</th>
            <th className="border px-4 py-2 font-medium">View</th>
          </tr>
        </thead>
        <tbody>
          {paginatedProducts.length === 0 ? (
            <tr>
              <td colSpan="8" className="text-center py-4">No records found.</td>
            </tr>
          ) : (
            paginatedProducts.map(({ purchase, item }, idx) => (
              <tr key={`${purchase.id}-${item.productId}-${idx}`} className="hover:bg-gray-50">
                <td className="border px-4 py-2 text-center">
                  {(currentPage - 1) * itemsPerPage + idx + 1}
                </td>
                <td className="border px-4 py-2 text-center">
                  {productsMap[item.productId] || "Unknown Product"}
                </td>
                <td className="border px-4 py-2 text-center">
                  {formatDate(purchase.date)}
                </td>
                <td className="border px-4 py-2 text-center">{item.quantity}</td>
                <td className="border px-4 py-2 text-center">{firmsMap[purchase.firmId]}</td>
                <td className="border px-4 py-2 text-center">{partiesMap[purchase.purchasePartyId]}</td>
                <td className="border px-4 py-2 text-center">₹ {item.totalPrice}</td>
                <td className="border px-4 py-2 text-center">
                  <button
                    onClick={() => handleView(purchase, item)}
                    className="text-blue-600 hover:text-blue-800"
                    title="View Details"
                  >
                    <FiEye size={20} />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-4">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(p) => setCurrentPage(p)}
          />
        </div>
      )}
    </div>
  );
};

export default PurchaseReport;
