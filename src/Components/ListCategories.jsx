import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import Pagination from "./Pagination";

const ListCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingCategory, setEditingCategory] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Search and pagination
  const [searchTerm, setSearchTerm] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const baseURL = import.meta.env.VITE_BASE_URL;
  const userId = localStorage.getItem("userId");

  // Fetch categories
  const fetchCategories = async () => {
    if (!userId) {
      setError("User ID not found. Please log in again.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await axios.get(`${baseURL}/category/all?userId=${userId}`);
      const sortedCategories = response.data.sort((a, b) => a.id - b.id);
      setCategories(sortedCategories);
      setError("");
    } catch (err) {
      setError("Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this category?")) return;

    try {
      await axios.delete(`${baseURL}/category/delete/${id}`);
      setCategories(categories.filter((category) => category.id !== id));
    } catch (err) {
      alert("Failed to delete category");
    }
  };

  const handleEdit = (id) => {
    const categoryToEdit = categories.find((c) => c.id === id);
    setEditingCategory(categoryToEdit);
    setIsEditModalOpen(true);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditingCategory((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();

    const payload = { catNm: editingCategory.catNm };

    try {
      await axios.put(`${baseURL}/category/edit/${editingCategory.id}`, payload);
      setCategories((prev) =>
        prev.map((cat) => (cat.id === editingCategory.id ? editingCategory : cat))
      );

      alert("Category updated successfully");
      setIsEditModalOpen(false);
      setEditingCategory(null);
    } catch (err) {
      console.error(err);
      alert("Failed to update category");
    }
  };

  const closeModal = () => {
    setIsEditModalOpen(false);
    setEditingCategory(null);
  };

  // Filtered categories based on search term
  const filteredCategories = categories.filter((cat) =>
    cat.catNm.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredCategories.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentCategories = filteredCategories.slice(indexOfFirstItem, indexOfLastItem);

  if (loading) return <p>Loading categories...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="max-w-4xl mx-auto mt-10 p-6 bg-white shadow-md rounded-md">
      {/* Top Controls */}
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
            placeholder="Search category"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="border px-2 py-1 rounded w-full sm:w-64"
          />
        </div>
      </div>

      {/* Category Table */}
      <table className="min-w-full table-auto border-collapse border border-gray-300 text-sm">
        <thead className="bg-gray-100">
          <tr>
            <th className="border px-4 py-2 whitespace-nowrap font-normal">Sr. No.</th>
            <th className="border px-4 py-2 whitespace-nowrap font-normal">Category Name</th>
            <th className="border px-4 py-2 whitespace-nowrap font-normal">Edit</th>
            <th className="border px-4 py-2 whitespace-nowrap font-normal">Delete</th>
          </tr>
        </thead>
        <tbody>
          {currentCategories.length === 0 ? (
            <tr>
              <td colSpan="4" className="text-center p-4">
                No categories found.
              </td>
            </tr>
          ) : (
            currentCategories.map(({ id, catNm }, index) => (
              <tr key={id} className="hover:bg-gray-50">
                <td className="border px-4 py-2 text-center">{indexOfFirstItem + index + 1}</td>
                <td className="border px-4 py-2">{catNm}</td>
                <td className="border px-4 py-2 text-center">
                  <button
                    onClick={() => handleEdit(id)}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    <FiEdit size={18} />
                  </button>
                </td>
                <td className="border px-4 py-2 text-center">
                  <button
                    onClick={() => handleDelete(id)}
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

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={(page) => setCurrentPage(page)}
        />
      )}

      {/* Edit Modal */}
      {isEditModalOpen && editingCategory && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-lg shadow-md w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4 text-center">Edit Category</h2>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <input
                type="text"
                name="catNm"
                value={editingCategory.catNm}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Category Name"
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
    </div>
  );
};

export default ListCategories;
