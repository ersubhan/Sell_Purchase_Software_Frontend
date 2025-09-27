import React, { useEffect, useState } from "react";
import axios from "axios";
import Pagination from "./Pagination";
import { FiEdit, FiTrash2 } from "react-icons/fi";

const SaleEntryMaster = () => {
  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingReceipt, setEditingReceipt] = useState(null);

  const baseURL = import.meta.env.VITE_BASE_URL;

  useEffect(() => {
    const fetchReceipts = async () => {
      const userId = localStorage.getItem("userId");
      if (!userId) {
        setError("User not logged in.");
        setLoading(false);
        return;
      }
      try {
        const res = await axios.get(`${baseURL}/receipt/all`, { params: { userId } });
        setReceipts(res.data.sort((a, b) => b.id - a.id));
        // console.log(res.data);
      } catch (err) {
        console.error(err);
        setError("Failed to load receipts");
      } finally {
        setLoading(false);
      }
    };
    fetchReceipts();
  }, []);

  const filteredReceipts = receipts.filter((receipt) => {
    const term = searchTerm.toLowerCase();
    return (
      receipt.receiptNumber.toLowerCase().includes(term) ||
      receipt.paymentMode?.toLowerCase().includes(term) ||
      receipt.narration?.toLowerCase().includes(term)
    );
  });

  const totalPages = Math.ceil(filteredReceipts.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentReceipts = filteredReceipts.slice(indexOfFirstItem, indexOfLastItem);

  const openEditModal = (receipt) => {
    setEditingReceipt({ ...receipt });
    setIsEditModalOpen(true);
  };
  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setEditingReceipt(null);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditingReceipt((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${baseURL}/receipt/edit/${editingReceipt.id}`, editingReceipt);
      setReceipts((prev) =>
        prev.map((r) => (r.id === editingReceipt.id ? editingReceipt : r))
      );
      closeEditModal();
      alert("Receipt updated successfully");
    } catch (err) {
      console.error(err);
      alert("Failed to update receipt");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this receipt?")) return;
    try {
      await axios.delete(`${baseURL}/receipt/delete/${id}`);
      setReceipts((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete receipt");
    }
  };

  if (loading) return <p>Loading receipts...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="max-w-6xl mx-auto mt-10 p-6 bg-white shadow-md rounded-md page-firm-list">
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
          <label htmlFor="search" className="font-medium whitespace-nowrap">Search:</label>
          <input
            id="search"
            type="text"
            placeholder="receipt no, payment mode, narration"
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            className="border border-gray-300 px-2 py-1 rounded w-full max-w-md text-sm"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-gray-300 rounded mt-10 ">
        <div className="min-w-[1400px]">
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
            {currentReceipts.length === 0 ? (
              <tr>
                <td colSpan="22" className="text-center py-4">No receipts found.</td>
              </tr>
            ) : (
              currentReceipts.map((r , idx) => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="border px-2 py-1 text-center">{idx + 1}</td>
                  <td className="border px-2 py-1 whitespace-nowrap text-center">{r.receiptNumber}</td>
                  <td className="border px-2 py-1 text-center">{new Date(r.date).toLocaleDateString()}</td>
                  <td className="border px-2 py-1 text-center">{r.firm?.firmName}</td>
                  <td className="border px-2 py-1 text-center">{r.customer?.name}</td>
                  <td className="border px-2 py-1 text-center">{r.totalAmount}</td>
                  <td className="border px-2 py-1 text-center">{r.paidAmount}</td>
                  <td className="border px-2 py-1 text-center">{r.netBalance}</td>
                  <td className="border px-2 py-1 text-center">{r.payingAmount}</td>
                  <td className="border px-2 py-1 text-center">{r.balanceAmount}</td>
                  <td className="border px-2 py-1 text-center">{r.paymentMode}</td>
                  <td className="border px-2 py-1 text-center">{r.narration}</td>
                  <td className="border px-2 py-1 text-center">{r.transactionId || "-"}</td>
                  <td className="border px-2 py-1 text-center">{r.bankName || "-"}</td>
                  <td className="border px-2 py-1 text-center">{r.chequeNumber || "-"}</td>
                  <td className="border px-2 py-1text-center">
                    {r.chequeDate ? new Date(r.chequeDate).toLocaleDateString() : "-"}
                  </td>
                  <td className="border px-2 py-1 text-center">{r.onlinePaymentType || "-"}</td>
                  <td className="border px-2 py-1 text-center">
                    <button onClick={() => openEditModal(r)} className="text-blue-600 hover:text-blue-800">
                      <FiEdit size={16} />
                    </button>
                  </td>
                  <td className="border px-2 py-1 text-center">
                    <button onClick={() => handleDelete(r.id)} className="text-red-600 hover:text-red-800">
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
      {isEditModalOpen && editingReceipt && (
        <div className="fixed inset-0 flex justify-center items-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-lg shadow-md w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4 text-center">Edit Receipt</h2>
            <form onSubmit={handleEditSubmit} className="space-y-4 text-sm">
              <input
                type="text"
                name="receiptNumber"
                value={editingReceipt.receiptNumber}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Receipt Number"
                required
              />
              <input
                type="date"
                name="date"
                value={editingReceipt.date.split("T")[0]}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                required
              />
              <input
                type="number"
                name="totalAmount"
                value={editingReceipt.totalAmount}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Total Amount"
                required
              />
              <input
                type="number"
                name="paidAmount"
                value={editingReceipt.paidAmount}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Paid Amount"
                required
              />
              <input
                type="text"
                name="paymentMode"
                value={editingReceipt.paymentMode}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Payment Mode"
                required
              />
              <textarea
                name="narration"
                value={editingReceipt.narration}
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

export default SaleEntryMaster;
