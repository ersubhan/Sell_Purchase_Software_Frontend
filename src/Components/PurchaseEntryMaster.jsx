import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import Pagination from "./Pagination"; // Ensure this component is present

const PurchaseEntryMaster = () => {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingPurchase, setEditingPurchase] = useState(null);

  const baseURL = import.meta.env.VITE_BASE_URL;

  useEffect(() => {
    const fetchPurchases = async () => {
      const userId = localStorage.getItem("userId");
      if (!userId) {
        setError("User not logged in.");
        setLoading(false);
        return;
      }
      try {
        const res = await axios.get(`${baseURL}/purchase-receipt/all`, { params: { userId } });
        setPurchases(res.data.sort((a, b) => b.id - a.id));
      } catch (err) {
        console.error(err);
        setError("Failed to load purchases");
      } finally {
        setLoading(false);
      }
    };
    fetchPurchases();
  }, []);

  const filteredPurchases = purchases.filter((purchase) => {
    const term = searchTerm.toLowerCase();
    return (
      purchase.receiptNumber.toLowerCase().includes(term) ||
      purchase.paymentMode?.toLowerCase().includes(term) ||
      purchase.narration?.toLowerCase().includes(term)
    );
  });

  const totalPages = Math.ceil(filteredPurchases.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentPurchases = filteredPurchases.slice(indexOfFirstItem, indexOfLastItem);

  const openEditModal = (purchase) => {
    setEditingPurchase({ ...purchase });
    setIsEditModalOpen(true);
  };
  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setEditingPurchase(null);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditingPurchase((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${baseURL}/purchase-receipt/edit/${editingPurchase.id}`, editingPurchase);
      setPurchases((prev) =>
        prev.map((p) => (p.id === editingPurchase.id ? editingPurchase : p))
      );
      closeEditModal();
      alert("Purchase updated successfully");
    } catch (err) {
      console.error(err);
      alert("Failed to update purchase");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this purchase?")) return;
    try {
      await axios.delete(`${baseURL}/purchase-receipt/delete/${id}`);
      setPurchases((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete purchase");
    }
  };

  if (loading) return <p>Loading purchases...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="max-w-6xl mx-auto mt-10 p-6 bg-white shadow-md rounded-md page-firm-list h-screen">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between mb-4 border-b pb-6">
        <div className="flex items-center gap-2">
          <label className="font-medium">Show</label>
          <select
            className="border px-2 py-1 rounded text-sm"
            value={itemsPerPage}
            onChange={(e) => { setItemsPerPage(+e.target.value); setCurrentPage(1); }}
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
          <span className="text-sm">entries</span>
        </div>
        <div className="flex items-center gap-2 justify-end w-full sm:w-auto mt-2 sm:mt-0">
          <label htmlFor="search" className="font-medium">Search:</label>
          <input
            id="search"
            type="text"
            placeholder="receipt no, payment mode, narration"
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            className="border px-2 py-1 rounded w-full max-w-md text-sm"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-gray-300 rounded">
        <div className="min-w-[1700px]">
        <table className="w-full table-auto border-collapse text-sm">
          <thead className="bg-gray-100 text-xs sm:text-sm">
            <tr>
              <th className="border px-2 py-1 whitespace-nowrap font-normal">Sr. No.</th>
              <th className="border px-2 py-1 whitespace-nowrap font-normal">Receipt No</th>
              <th className="border px-2 py-1 whitespace-nowrap font-normal">Date</th>
              <th className="border px-2 py-1 whitespace-nowrap font-normal">Firm Name</th>
              <th className="border px-2 py-1 whitespace-nowrap font-normal">Customer Name</th>
              <th className="border px-2 py-1 whitespace-nowrap font-normal">Total</th>
              <th className="border px-2 py-1 whitespace-nowrap font-normal">Paid</th>
              <th className="border px-2 py-1 whitespace-nowrap font-normal">Net Balance</th>
              <th className="border px-2 py-1 whitespace-nowrap font-normal">Paying</th>
              <th className="border px-2 py-1 whitespace-nowrap font-normal">Balance</th>
              <th className="border px-2 py-1 whitespace-nowrap font-normal">Payment Mode</th>
              <th className="border px-2 py-1 whitespace-nowrap font-normal">Narration</th>
              <th className="border px-2 py-1 whitespace-nowrap font-normal">Transaction ID</th>
              <th className="border px-2 py-1 whitespace-nowrap font-normal">Bank Name</th>
              <th className="border px-2 py-1 whitespace-nowrap font-normal">Cheque No</th>
              <th className="border px-2 py-1 whitespace-nowrap font-normal">Cheque Date</th>
              <th className="border px-2 py-1 whitespace-nowrap font-normal">Online Type</th>
              <th className="border px-2 py-1 whitespace-nowrap font-normal">Edit</th>
              <th className="border px-2 py-1 whitespace-nowrap font-normal">Delete</th>
            </tr>
          </thead>
          <tbody>
            {currentPurchases.length === 0 ? (
              <tr>
                <td colSpan="20" className="text-center py-4">No purchases found.</td>
              </tr>
            ) : (
              currentPurchases.map((p, idx) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="border px-2 py-1 text-center">{idx + 1}</td>
                  <td className="border px-2 py-1 whitespace-nowrap text-center">{p.receiptNumber}</td>
                  <td className="border px-2 py-1 text-center">{new Date(p.date).toLocaleDateString()}</td>
                  <td className="border px-2 py-1 text-center">{p.firm?.firmName}</td>
                  <td className="border px-2 py-1 text-center">{p.customer?.name}</td>
                  <td className="border px-2 py-1 text-center">{p.totalAmount}</td>
                  <td className="border px-2 py-1 text-center">{p.paidAmount}</td>
                  <td className="border px-2 py-1 text-center">{p.netBalance}</td>
                  <td className="border px-2 py-1 text-center">{p.payingAmount}</td>
                  <td className="border px-2 py-1 text-center">{p.balanceAmount}</td>
                  <td className="border px-2 py-1 text-center">{p.paymentMode}</td>
                  <td className="border px-2 py-1 text-center">{p.narration}</td>
                  <td className="border px-2 py-1 text-center">{p.transactionId || "-"}</td>
                  <td className="border px-2 py-1 text-center">{p.bankName || "-"}</td>
                  <td className="border px-2 py-1 text-center">{p.chequeNumber || "-"}</td>
                  <td className="border px-2 py-1 text-center">
                    {p.chequeDate ? new Date(p.chequeDate).toLocaleDateString() : "-"}
                  </td>
                  <td className="border px-2 py-1 text-center">{p.onlinePaymentType || "-"}</td>
                  <td className="border px-2 py-1 text-center">
                    <button onClick={() => openEditModal(p)} className="text-blue-600 hover:text-blue-800">
                      <FiEdit size={16} />
                    </button>
                  </td>
                  <td className="border px-2 py-1 text-center">
                    <button onClick={() => handleDelete(p.id)} className="text-red-600 hover:text-red-800">
                      <FiTrash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      )}

      {/* Edit Modal */}
      {isEditModalOpen && editingPurchase && (
        <div className="fixed inset-0 flex justify-center items-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-lg shadow-md w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4 text-center">Edit Purchase</h2>
            <form onSubmit={handleEditSubmit} className="space-y-4 text-sm">
              <input
                type="text"
                name="receiptNumber"
                value={editingPurchase.receiptNumber}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Receipt Number"
                required
              />
              <input
                type="date"
                name="date"
                value={editingPurchase.date.split("T")[0]}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                required
              />
              <input
                type="number"
                name="totalAmount"
                value={editingPurchase.totalAmount}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Total Amount"
                required
              />
              <input
                type="number"
                name="paidAmount"
                value={editingPurchase.paidAmount}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Paid Amount"
                required
              />
              <input
                type="text"
                name="paymentMode"
                value={editingPurchase.paymentMode}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Payment Mode"
                required
              />
              <textarea
                name="narration"
                value={editingPurchase.narration}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Narration"
              />
              <div className="flex justify-end space-x-4">
                <button onClick={closeEditModal} type="button" className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400">Cancel</button>
                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PurchaseEntryMaster;
