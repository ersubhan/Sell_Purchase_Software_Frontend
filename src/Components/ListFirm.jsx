import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import Pagination from "./Pagination";

const ListFirm = () => {
  const [firms, setFirms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingFirm, setEditingFirm] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedLogo, setSelectedLogo] = useState(null);
  const [isLogoModalOpen, setIsLogoModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [users, setUsers] = useState([]);

  // pagination logic
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

  const filteredFirms = firms.filter((firm) =>
    firm.firmName.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const currentFirms = filteredFirms.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredFirms.length / itemsPerPage);

  const baseURL = import.meta.env.VITE_BASE_URL;
  const imageBaseURL = import.meta.env.VITE_IMAGE_BASE_URL;
  const userId = localStorage.getItem("userId");
  const role = localStorage.getItem("role");

  const fetchFirms = async () => {
    try {
      setLoading(true);
      let url = `${baseURL}/firm/all`;

      // Only include userId if not superadmin
      if (role !== "superadmin") {
        if (!userId) {
          setError("User ID not found. Please log in again.");
          setLoading(false);
          return;
        }
        url += `?userId=${userId}`;
      }

      const res = await axios.get(url);
      setFirms(res.data.sort((a, b) => a.id - b.id));
      setError("");
    } catch (err) {
      console.error("Firm fetch error:", err);
      setError("Failed to load firms");
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await axios.get(`${baseURL}/users/role-wise`, {
        params: { role, userId },
      });
      setUsers(res.data);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  useEffect(() => {
    fetchFirms();
    fetchUsers();
  }, []);

  const handleLogoClick = (logo) => {
    setSelectedLogo(logo);
    setIsLogoModalOpen(true);
  };
  const closeLogoModal = () => {
    setSelectedLogo(null);
    setIsLogoModalOpen(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this firm?")) return;
    try {
      await axios.delete(`${baseURL}/firm/delete/${id}`);
      setFirms((prev) => prev.filter((f) => f.id !== id));
    } catch {
      alert("Failed to delete firm");
    }
  };

  const handleEdit = (id) => {
    const firm = firms.find((f) => f.id === id);
    setEditingFirm(firm);
    setIsEditModalOpen(true);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditingFirm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const { id, firmName, contact, email, address } = editingFirm;
    const payload = { firmName, contact, email, address };
    try {
      await axios.put(`${baseURL}/firm/edit/${id}`, payload);
      setFirms((prev) =>
        prev.map((f) => (f.id === id ? { ...f, ...payload } : f))
      );
      alert("Firm updated successfully");
      setIsEditModalOpen(false);
      setEditingFirm(null);
    } catch {
      alert("Failed to update firm");
    }
  };

  const closeModal = () => {
    setIsEditModalOpen(false);
    setEditingFirm(null);
  };

  if (loading) return <p>Loading firms...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="page-firm-list h-screen w-auto mx-auto mt-10 p-6 bg-white shadow-md rounded-md mb-5">
      <div className="overflow-x-auto max-w-full">
        <div className="mb-4 flex justify-between items-center flex-wrap gap-4">
          {/* Show Entries Dropdown */}
          <div className="flex items-center gap-2">
            <label htmlFor="entries">Show</label>
            <select
              id="entries"
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1); // reset to first page
              }}
              className="border px-2 py-1 rounded text-sm"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span className="text-sm">entries</span>
          </div>

          {/* Search Field */}
          <div className="flex items-center gap-2">
            <label htmlFor="search">Search:</label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by firm name..."
              className="border px-2 py-1 rounded w-full max-w-xs text-sm"
            />
          </div>
        </div>

        <table className="min-w-[1400px] table-auto border-collapse border border-gray-300">
          <thead>
            <tr className="bg-gray-100">
              <th className="border px-4 py-2 text-sm font-normal whitespace-nowrap">
                Sr. No.
              </th>
              <th className="border px-4 py-2 text-sm font-normal whitespace-nowrap">
                Logo
              </th>
              <th className="border px-4 py-2 text-sm font-normal whitespace-nowrap">
                Firm Name
              </th>
              <th className="border px-4 py-2 text-sm font-normal whitespace-nowrap">
                Contact
              </th>
              <th className="border px-4 py-2 text-sm font-normal whitespace-nowrap">
                Email
              </th>
              <th className="border px-4 py-2 text-sm font-normal whitespace-nowrap">
                Address
              </th>
              <th className="border px-4 py-2 text-sm font-normal whitespace-nowrap">
                GST
              </th>
              <th className="border px-4 py-2 text-sm font-normal whitespace-nowrap">
                PAN
              </th>
              <th className="border px-4 py-2 text-sm font-normal whitespace-nowrap">
                DC Initial
              </th>
              <th className="border px-4 py-2 text-sm font-normal whitespace-nowrap">
                Sale GST
              </th>
              <th className="border px-4 py-2 text-sm font-normal whitespace-nowrap">
                Sale No GST
              </th>
              <th className="border px-4 py-2 text-sm font-normal whitespace-nowrap">
                Sale Receipt
              </th>
              <th className="border px-4 py-2 text-sm font-normal whitespace-nowrap">
                Quotation
              </th>
              <th className="border px-4 py-2 text-sm font-normal whitespace-nowrap">
                Purchase Ref
              </th>
              <th className="border px-4 py-2 text-sm font-normal whitespace-nowrap">
                Proforma GST
              </th>
              <th className="border px-4 py-2 text-sm font-normal whitespace-nowrap">
                Proforma No GST
              </th>
              <th className="border px-4 py-2 text-sm font-normal whitespace-nowrap">
                Account Name
              </th>
              <th className="border px-4 py-2 text-sm font-normal whitespace-nowrap">
                Bank
              </th>
              <th className="border px-4 py-2 text-sm font-normal whitespace-nowrap">
                IFSC
              </th>
              <th className="border px-4 py-2 text-sm font-normal whitespace-nowrap">
                Account
              </th>
              <th className="border px-4 py-2 text-sm font-normal whitespace-nowrap">
                Username
              </th>
              <th className="border px-4 py-2 text-sm font-normal whitespace-nowrap">
                Password
              </th>
              <th className="border px-4 py-2 text-sm font-normal whitespace-nowrap">
                Edit
              </th>
              <th className="border px-4 py-2 text-sm font-normal whitespace-nowrap">
                Delete
              </th>
            </tr>
          </thead>
          <tbody>
            {currentFirms.length === 0 ? (
              <tr>
                <td colSpan="24" className="text-center py-4">
                  No firms found.
                </td>
              </tr>
            ) : (
              currentFirms.map((firm, index) => {
                const {
                  id,
                  firmName,
                  contact,
                  email,
                  address,
                  firmLogo,
                  gstNumber,
                  panNumber,
                  deliveryChallanInitial,
                  saleEntryInitialGST,
                  saleEntryInitialNoGST,
                  saleReceiptInitial,
                  saleQuotationInitial,
                  purchaseRefInitial,
                  proformaInitialGST,
                  proformaInitialNoGST,
                  accountName,
                  bankName,
                  ifscCode,
                  accountNumber,
                  userId, // make sure this exists in your firm model
                } = firm;

                // Match user by userId
                const user = users.find((u) => u.id === userId);

                return (
                  <tr key={id} className="hover:bg-gray-50">
                    <td className="border px-4 py-2">
                      {indexOfFirstItem + index + 1}
                    </td>

                    <td className="border px-4 py-2">
                      {firmLogo ? (
                        <img
                          src={`${imageBaseURL}/firm/${firmLogo}`}
                          alt={firmName}
                          className="w-16 h-auto object-contain cursor-pointer"
                          onClick={() =>
                            handleLogoClick(
                              `${imageBaseURL}/firmLogo/${firmLogo}`
                            )
                          }
                        />
                      ) : (
                        "-"
                      )}
                    </td>

                    <td className="border px-4 py-2">{firmName}</td>
                    <td className="border px-4 py-2">{contact}</td>
                    <td className="border px-4 py-2">{email}</td>
                    <td className="border px-4 py-2">{address}</td>
                    <td className="border px-4 py-2">{gstNumber}</td>
                    <td className="border px-4 py-2">{panNumber}</td>
                    <td className="border px-4 py-2">
                      {deliveryChallanInitial}
                    </td>
                    <td className="border px-4 py-2">{saleEntryInitialGST}</td>
                    <td className="border px-4 py-2">
                      {saleEntryInitialNoGST}
                    </td>
                    <td className="border px-4 py-2">{saleReceiptInitial}</td>
                    <td className="border px-4 py-2">{saleQuotationInitial}</td>
                    <td className="border px-4 py-2">{purchaseRefInitial}</td>
                    <td className="border px-4 py-2">{proformaInitialGST}</td>
                    <td className="border px-4 py-2">{proformaInitialNoGST}</td>
                    <td className="border px-4 py-2">{accountName}</td>
                    <td className="border px-4 py-2">{bankName}</td>
                    <td className="border px-4 py-2">{ifscCode}</td>
                    <td className="border px-4 py-2">{accountNumber}</td>

                    {/* Show Username and Password from user */}
                    <td className="border px-4 py-2">
                      {user?.username || "-"}
                    </td>
                    <td className="border px-4 py-2">
                      {firm.User?.visiblePassword || "-"}
                    </td>

                    <td className="border px-4 py-2 text-center">
                      <button
                        onClick={() => handleEdit(id)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <FiEdit size={20} />
                      </button>
                    </td>
                    <td className="border px-4 py-2 text-center">
                      <button
                        onClick={() => handleDelete(id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <FiTrash2 size={20} />
                      </button>
                    </td>
                  </tr>
                );
              })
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
      </div>

      {/* Edit Modal */}
      {isEditModalOpen && editingFirm && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-lg shadow-md w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4 text-center">
              Edit Firm
            </h2>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <input
                type="text"
                name="firmName"
                value={editingFirm.firmName}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Firm Name"
                required
              />
              <input
                type="tel"
                name="contact"
                value={editingFirm.contact}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Contact"
                required
              />
              <input
                type="email"
                name="email"
                value={editingFirm.email}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Email"
                required
              />
              <textarea
                name="address"
                value={editingFirm.address}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Address"
                rows="3"
                required
              />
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

      {/* Logo Modal */}
      {isLogoModalOpen && selectedLogo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70">
          <div className="relative bg-white rounded-lg shadow-lg">
            <button
              onClick={closeLogoModal}
              className="absolute top-0 right-5 text-black hover:text-red-500 text-5xl"
            >
              ×
            </button>
            <img
              src={selectedLogo}
              alt="Firm Logo"
              className="max-w-full max-h-[80vh] object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ListFirm;
