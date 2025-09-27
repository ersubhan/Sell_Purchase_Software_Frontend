import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiEdit, FiTrash2 } from "react-icons/fi";

const ListEmployees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // Edit modal state
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Image modal state
  const [selectedImage, setSelectedImage] = useState(null);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);

  const userId = localStorage.getItem("userId");
  const baseURL = import.meta.env.VITE_BASE_URL;
  const imageBaseURL = import.meta.env.VITE_IMAGE_BASE_URL;

  const fetchEmployees = async () => {
    if (!userId) {
      setError("User ID not found. Please log in again.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await axios.get(
        `${baseURL}/employee/all?userId=${userId}`
      );
      setEmployees(response.data);
      setError("");
    } catch (err) {
      setError("Failed to load employees");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this employee?"))
      return;

    try {
      await axios.delete(`${baseURL}/employee/delete/${id}`);
      setEmployees(employees.filter((emp) => emp.id !== id));
      alert("Employee deleted successfully");
    } catch (err) {
      alert("Failed to delete employee");
    }
  };

  const handleEdit = (id) => {
    const empToEdit = employees.find((emp) => emp.id === id);
    setEditingEmployee({ ...empToEdit });
    setIsEditModalOpen(true);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditingEmployee((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.put(
        `${baseURL}/employee/edit/${editingEmployee.id}`,
        editingEmployee
      );
      setEmployees((prev) =>
        prev.map((emp) =>
          emp.id === editingEmployee.id ? editingEmployee : emp
        )
      );
      alert("Employee updated successfully");
      setIsEditModalOpen(false);
      setEditingEmployee(null);
    } catch (err) {
      alert("Failed to update employee");
    }
  };

  const closeModal = () => {
    setIsEditModalOpen(false);
    setEditingEmployee(null);
  };

  const handleImageClick = (image) => {
    setSelectedImage(image);
    setIsImageModalOpen(true);
  };

  const closeImageModal = () => {
    setSelectedImage(null);
    setIsImageModalOpen(false);
  };

  const filteredEmployees = employees.filter(
    (emp) =>
      emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.userName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentEmployees = filteredEmployees.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  if (loading) return <p>Loading employees...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="max-w-6xl mx-auto mt-10 p-6 bg-white shadow-md rounded-md">
      {/* Controls: Show entries & Search */}
      <div className="flex flex-wrap items-center justify-between mb-4 border-b pb-4">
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
            {[10, 25, 50, 100].map((num) => (
              <option key={num} value={num}>
                {num}
              </option>
            ))}
          </select>
          <span className="text-sm">entries</span>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="search" className="font-medium whitespace-nowrap">
            Search:
          </label>
          <input
            id="search"
            type="text"
            placeholder="Search by name or username"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="border px-2 py-1 rounded w-full sm:w-64"
          />
        </div>
      </div>

      {/* Employee Table */}
      <div className="page-firm-list w-full overflow-auto">
        <div className="overflow-x-auto">
          <table className="min-w-[1300px] table-auto border-collapse border border-gray-300 text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="border px-4 py-2 font-normal whitespace-nowrap">
                  Sr. No.
                </th>
                <th className="border px-4 py-2 font-normal whitespace-nowrap">
                  Name
                </th>
                <th className="border px-4 py-2 font-normal whitespace-nowrap">
                  Username
                </th>
                <th className="border px-4 py-2 font-normal whitespace-nowrap">
                  Contact
                </th>
                <th className="border px-4 py-2 font-normal whitespace-nowrap">
                  Email
                </th>
                <th className="border px-4 py-2 font-normal whitespace-nowrap">
                  Address
                </th>
                <th className="border px-4 py-2 font-normal whitespace-nowrap">
                  Image
                </th>
                <th className="border px-4 py-2 font-normal whitespace-nowrap">
                  Firm Name
                </th>
                <th className="border px-4 py-2 font-normal whitespace-nowrap">
                  UserName
                </th>
                <th className="border px-4 py-2 font-normal whitespace-nowrap">
                  Password
                </th>
                <th className="border px-4 py-2 font-normal whitespace-nowrap">
                  View Pages
                </th>
                <th className="border px-4 py-2 font-normal whitespace-nowrap">
                  Edit
                </th>
                <th className="border px-4 py-2 font-normal whitespace-nowrap">
                  Delete
                </th>
              </tr>
            </thead>
            <tbody>
              {currentEmployees.length === 0 ? (
                <tr>
                  <td colSpan="13" className="text-center p-4">
                    No employees found.
                  </td>
                </tr>
              ) : (
                currentEmployees.map((emp, index) => (
                  <tr key={emp.id} className="hover:bg-gray-50">
                    <td className="border px-4 py-2 text-center">
                      {indexOfFirstItem + index + 1}
                    </td>
                    <td className="border px-4 py-2 text-center">{emp.name}</td>
                    <td className="border px-4 py-2 text-center">
                      {emp.userName}
                    </td>
                    <td className="border px-4 py-2 text-center">
                      {emp.contact}
                    </td>
                    <td className="border px-4 py-2 text-center">
                      {emp.email}
                    </td>
                    <td className="border px-4 py-2 text-center">
                      {emp.address}
                    </td>
                    <td className="border px-4 py-2 text-center">
                      {emp.image ? (
                        <img
                          src={`${imageBaseURL}/employee/${emp.image}`}
                          alt={emp.name}
                          className="w-16 h-12 object-cover rounded cursor-pointer hover:scale-105 transition"
                          onClick={() =>
                            handleImageClick(
                              `${imageBaseURL}/employee/${emp.image}`
                            )
                          }
                        />
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="border px-4 py-2 text-center">
                      {emp.firmId}
                    </td>
                    <td className="border px-4 py-2 text-center">
                      {emp.userName}
                    </td>
                    <td className="border px-4 py-2 text-center">
                      {emp.password}
                    </td>
                    {/* <td className="border px-4 py-2 text-center">
                      {emp.viewPages}
                    </td> */}
                    <td className="border px-4 py-2 text-center">
                      {Array.isArray(emp.viewPages)
                        ? emp.viewPages.join(", ")
                        : typeof emp.viewPages === "string"
                        ? emp.viewPages.split("").join(", ")
                        : "-"}
                    </td>
                    <td className="border px-4 py-2 text-center">
                      <button
                        onClick={() => handleEdit(emp.id)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <FiEdit size={18} />
                      </button>
                    </td>
                    <td className="border px-4 py-2 text-center">
                      <button
                        onClick={() => handleDelete(emp.id)}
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
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-4 space-x-2">
          {[...Array(totalPages).keys()].map((page) => (
            <button
              key={page + 1}
              onClick={() => setCurrentPage(page + 1)}
              className={`px-3 py-1 rounded ${
                currentPage === page + 1
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200"
              }`}
            >
              {page + 1}
            </button>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && editingEmployee && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-lg shadow-md w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4 text-center">
              Edit Employee
            </h2>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <input
                type="text"
                name="name"
                value={editingEmployee.name}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Name"
                required
              />
              <input
                type="text"
                name="userName"
                value={editingEmployee.userName}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Username"
                required
              />
              <input
                type="text"
                name="contact"
                value={editingEmployee.contact}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Contact"
              />
              <input
                type="email"
                name="email"
                value={editingEmployee.email}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Email"
              />
              <input
                type="text"
                name="address"
                value={editingEmployee.address}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Address"
              />
              <input
                type="text"
                name="firmId"
                value={editingEmployee.firmId}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Firm ID"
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

      {/* Image Modal */}
      {isImageModalOpen && selectedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70">
          <div className="relative bg-white rounded-lg shadow-lg">
            <button
              onClick={closeImageModal}
              className="absolute top-0 right-5 text-black hover:text-red-500 text-5xl"
            >
              ×
            </button>
            <img
              src={selectedImage}
              alt="Employee"
              className="max-w-full max-h-[80vh] object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ListEmployees;
