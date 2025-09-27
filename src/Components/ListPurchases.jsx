import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { FiEye, FiEdit, FiTrash2 } from "react-icons/fi";
import Pagination from "./Pagination";

const ListPurchases = () => {
  const [purchases, setPurchases] = useState([]);
  const [productsMap, setProductsMap] = useState({});
  const [firms, setFirms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingPurchase, setEditingPurchase] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");


      // pagination logic
    const filteredPurchases = purchases.filter((p) => {
      const term = searchTerm.toLowerCase();
      const date = new Date(p.date);
      const fromOK = !fromDate || date >= new Date(fromDate);
      const toOK = !toDate || date <= new Date(toDate);
      const match = (
        p.invoiceNumber.toLowerCase().includes(term) ||
        p.purchaseParty?.name?.toLowerCase().includes(term)
      );
      return fromOK && toOK && match;
    });


    const totalPages = Math.ceil(filteredPurchases.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentPurchases = filteredPurchases.slice(indexOfFirstItem, indexOfLastItem);
  

  const baseURL = import.meta.env.VITE_BASE_URL;
  const userId = localStorage.getItem("userId");

  useEffect(() => {
    if (!userId) {
      setError("User not logged in.");
      setLoading(false);
      return;
    }

    async function fetchData() {
      setLoading(true);
      setError("");
      try {
        const [purchaseRes, productRes, firmRes] = await Promise.all([
          axios.get(`${baseURL}/purchase/get-bill`, { params: { userId } }),
          axios.get(`${baseURL}/product/all`, { params: { userId } }),
          axios.get(`${baseURL}/firm/all`, { params: { userId } }),
        ]);

        // Sort purchases by id ascending
        setPurchases(purchaseRes.data.sort((a, b) => a.id - b.id));

        // Create product map: id -> productName
        const prodMap = {};
        productRes.data.forEach((p) => {
          prodMap[p.id] = p.productName;
        });
        setProductsMap(prodMap);

        setFirms(firmRes.data);
      } catch (err) {
        console.error("Failed to load data:", err);
        setError("Failed to load purchases, products, or firms data.");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [userId, baseURL]);

  // Memoize firm map to avoid recomputation on each render
  const firmMap = useMemo(() => {
    const map = {};
    firms.forEach((f) => {
      map[f.id] = f.firmName;
    });
    return map;
  }, [firms]);

  const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString("en-IN");

  // Open purchase invoice preview in new tab with data saved in localStorage
  const handleView = (purchase) => {
    const invoiceData = {
      ...purchase,
      purchasePartyName: purchase.purchaseParty?.name || purchase.purchasePartyId,
      firmName: firmMap[purchase.firmId] || purchase.firmId,
      PurchaseItems:
        purchase.PurchaseItems?.map((item) => ({
          ...item,
          productName: productsMap[item.productId] || item.productId,
        })) || [],
    };

    localStorage.setItem("purchaseInvoiceData", JSON.stringify(invoiceData)); // updated key

    window.open(
      "/purchase-invoice-preview",
      "_blank",
      "width=900,height=700,scrollbars=yes,resizable=yes"
    );
  };

  // Delete purchase with confirmation
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this purchase?"))
      return;

    try {
      await axios.delete(`${baseURL}/purchase/delete/${id}`);
      setPurchases((prev) => prev.filter((p) => p.id !== id));
      alert("Purchase deleted successfully");
    } catch (err) {
      alert("Failed to delete purchase");
      console.error(err);
    }
  };

  // Open edit modal for selected purchase
  const handleEdit = (id) => {
    const purchaseToEdit = purchases.find((p) => p.id === id);
    setEditingPurchase({ ...purchaseToEdit }); // clone to avoid direct mutation
    setIsEditModalOpen(true);
  };

  // Handle input changes inside edit modal
  const handleEditChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditingPurchase((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Submit updated purchase data to API
  const handleEditSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.put(
        `${baseURL}/purchase/edit/${editingPurchase.id}`,
        editingPurchase
      );
      setPurchases((prev) =>
        prev.map((p) => (p.id === editingPurchase.id ? editingPurchase : p))
      );
      alert("Purchase updated successfully");
      setIsEditModalOpen(false);
      setEditingPurchase(null);
    } catch (err) {
      alert("Failed to update purchase");
      console.error(err);
    }
  };

  const closeModal = () => {
    setIsEditModalOpen(false);
    setEditingPurchase(null);
  };

  if (loading) return <p>Loading purchases data...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="max-w-6xl mx-auto mt-10 p-6 bg-white shadow-md rounded-md">
      {/* Date Range Filter */}
    <div className="flex justify-around mb-10 border-b pb-6 flex-wrap gap-4">
      <div className="flex items-center gap-2">
        <label className="font-medium text-sm">From Date:</label>
        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          className="border px-2 py-1 rounded text-sm"
        />
      </div>

      <div className="flex items-center gap-2">
        <label className="font-medium text-sm">To Date:</label>
        <input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          className="border px-2 py-1 rounded text-sm"
        />
      </div>

      <div className="self-center">
        <button
          onClick={() => setCurrentPage(1)}
          className="bg-blue-600 text-white text-sm px-2 py-1 rounded hover:bg-blue-700"
        >
          Search
        </button>
      </div>
    </div>

          {/* search Controls */}
    <div className="flex flex-wrap items-center justify-between mb-4 border-b pb-6">
      {/* Show Entries */}
      <div className="flex items-center gap-2">
        <label className="font-medium text-sm">Show</label>
        <select
          className="border px-2 py-1 rounded text-sm"
          value={itemsPerPage}
          onChange={(e) => {
            setCurrentPage(1);
            setItemsPerPage(parseInt(e.target.value));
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
        <input
          type="text"
          placeholder="Search invoice or party"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border px-2 py-1 rounded text-sm"
        />
        <button
          onClick={() => setCurrentPage(1)}
          className="bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700 text-sm"
        >
          Search
        </button>
      </div>
    </div>


      <table className="min-w-full table-auto border border-gray-300 mt-10 text-sm">
        <thead className="bg-gray-100">
          <tr>
            <th className="border px-4 py-2 whitespace-nowrap font-normal">Sr. No.</th>
            <th className="border px-4 py-2 whitespace-nowrap font-normal">Invoice Number</th>
            <th className="border px-4 py-2 whitespace-nowrap font-normal">Date</th>
            <th className="border px-4 py-2 whitespace-nowrap font-normal">Purchase Party</th>
            <th className="border px-4 py-2 whitespace-nowrap font-normal">Firm Name</th>
            <th className="border px-4 py-2 whitespace-nowrap font-normal">GST</th>
            <th className="border px-4 py-2 whitespace-nowrap font-normal">Total</th>
            <th className="border px-4 py-2 whitespace-nowrap font-normal">View</th>
            {/* <th className="border px-4 py-2">Edit</th> */}
            <th className="border px-4 py-2 whitespace-nowrap font-normal">Delete</th>
          </tr>
        </thead>

        <tbody>
          {currentPurchases.length === 0 ? (
            <tr>
              <td colSpan="10" className="text-center py-4">
                No purchases found.
              </td>
            </tr>
          ) : (
            currentPurchases.map((purchase, index) => (
              <tr key={purchase.id} className="hover:bg-gray-50">
                <td className="border px-4 py-2 text-center">
                  {indexOfFirstItem + index + 1}
                </td>
                <td className="border px-4 py-2 text-center">
                  {purchase.invoiceNumber}
                </td>
                <td className="border px-4 py-2 text-center">
                  {formatDate(purchase.date)}
                </td>
                <td className="border px-4 py-2 text-center">
                  {purchase.purchaseParty?.name || purchase.purchasePartyId}
                </td>
                <td className="border px-4 py-2 text-center">
                  {firmMap[purchase.firmId] || purchase.firmId}
                </td>
                <td className="border px-4 py-2 text-center">
                  {purchase.gstApplicable ? "Yes" : "No"}
                </td>
                <td className="border px-4 py-2 text-center">
                  {purchase.totalAmount} ₹
                </td>
                <td className="border px-4 py-2 text-center">
                  <button
                    onClick={() => handleView(purchase)}
                    className="text-blue-600 hover:text-blue-800"
                    title="View Details"
                  >
                    <FiEye size={20} />
                  </button>
                </td>
                {/* <td className="border px-4 py-2 text-center">
                  <button
                    onClick={() => handleEdit(purchase.id)}
                    className="text-blue-600 hover:text-blue-800"
                    title="Edit Purchase"
                  >
                    <FiEdit size={20} />
                  </button>
                </td> */}
                <td className="border px-4 py-2 text-center">
                  <button
                    onClick={() => handleDelete(purchase.id)}
                    className="text-red-600 hover:text-red-800"
                    title="Delete Purchase"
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

      {/* Edit Modal */}
      {isEditModalOpen && editingPurchase && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-lg shadow-md w-full max-w-lg">
            <h2 className="text-xl font-semibold mb-4 text-center">
              Edit Purchase
            </h2>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block mb-1 font-medium">Invoice Number</label>
                <input
                  type="text"
                  name="invoiceNumber"
                  value={editingPurchase.invoiceNumber}
                  onChange={handleEditChange}
                  className="w-full border border-gray-300 px-3 py-2 rounded"
                  required
                />
              </div>
              <div>
                <label className="block mb-1 font-medium">Date</label>
                <input
                  type="date"
                  name="date"
                  value={editingPurchase.date?.slice(0, 10)}
                  onChange={handleEditChange}
                  className="w-full border border-gray-300 px-3 py-2 rounded"
                  required
                />
              </div>
              <div>
                <label className="block mb-1 font-medium">
                  Purchase Party ID
                </label>
                <input
                  type="text"
                  name="purchasePartyId"
                  value={editingPurchase.purchasePartyId}
                  onChange={handleEditChange}
                  className="w-full border border-gray-300 px-3 py-2 rounded"
                  required
                />
              </div>
              <div>
                <label className="block mb-1 font-medium">Firm ID</label>
                <input
                  type="text"
                  name="firmId"
                  value={editingPurchase.firmId}
                  onChange={handleEditChange}
                  className="w-full border border-gray-300 px-3 py-2 rounded"
                  required
                />
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  name="gstApplicable"
                  checked={editingPurchase.gstApplicable}
                  onChange={handleEditChange}
                  id="gstApplicable"
                />
                <label htmlFor="gstApplicable">GST Applicable</label>
              </div>
              <div>
                <label className="block mb-1 font-medium">
                  Total Amount (₹)
                </label>
                <input
                  type="number"
                  name="totalAmount"
                  value={editingPurchase.totalAmount}
                  onChange={handleEditChange}
                  className="w-full border border-gray-300 px-3 py-2 rounded"
                  min="0"
                  step="0.01"
                  required
                />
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

export default ListPurchases;
