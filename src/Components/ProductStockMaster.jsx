import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import Pagination from "./Pagination";

const ProductStockMaster = () => {
  const [stockItems, setStockItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingItem, setEditingItem] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // pagination logic
  const filteredStock = stockItems.filter(({ Product, stockRef }) => {
    const term = searchTerm.toLowerCase();
    return (
      Product.productName.toLowerCase().includes(term) ||
      Product.productCode?.toLowerCase().includes(term) ||
      stockRef?.toLowerCase().includes(term)
    );
  });

  const totalPages = Math.ceil(filteredStock.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentStock = filteredStock.slice(indexOfFirstItem, indexOfLastItem);

  const baseURL = import.meta.env.VITE_BASE_URL;
  const imageBaseURL = import.meta.env.VITE_IMAGE_BASE_URL;

  const fetchStocks = async () => {
    try {
      setLoading(true);
      const userId = localStorage.getItem("userId");
      if (!userId) {
        setError("User not logged in.");
        setLoading(false);
        return;
      }

      const res = await axios.get(`${baseURL}/stock/all`, {
        params: { userId },
      });

      const flattenedItems = [];
      res.data.forEach((stock) => {
        stock.StockItems.forEach((item) => {
          flattenedItems.push({
            ...item,
            stockRef: stock.refNumber,
            stockId: stock.id, // ✅ needed if you want to edit stock-level info
            Product: item.Product,
          });
        });
      });

      setStockItems(flattenedItems);
    } catch (err) {
      setError("Failed to load stock data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStocks();
  }, []);

  const handleEdit = (id) => {
    const itemToEdit = stockItems.find((item) => item.id === id);
    setEditingItem(itemToEdit);
    setIsEditModalOpen(true);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditingItem((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      refNumber: editingItem.stockRef,
      items: [
        {
          productId: editingItem.Product.id,
          quantity: editingItem.quantity,
        },
      ],
    };

    try {
      await axios.put(`${baseURL}/stock/edit/${editingItem.stockId}`, payload); // ✅ use stockId here
      await fetchStocks();
      setIsEditModalOpen(false);
      setEditingItem(null);
      alert("Stock updated successfully");
    } catch (err) {
      console.error(err);
      alert("Failed to update stock");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this stock item?"))
      return;

    try {
      await axios.delete(`${baseURL}/stock/delete/${id}`);
      await fetchStocks(); // function that fetches all stocks and updates state
      alert("Stock item deleted successfully");
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete stock item");
    }
  };

  if (loading) return <p>Loading stock data...</p>;
  if (error) return <p className="text-red-600">{error}</p>;
  if (!stockItems.length) return <p>No stock data found.</p>;

  return (
    <div className="max-w-6xl mx-auto mt-8 p-4 bg-white shadow rounded">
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
            placeholder="Search Product,St. Ref,Pr. Code"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="border px-2 py-1 rounded w-full sm:w-64"
          />
        </div>
      </div>

      <table className="min-w-full border-collapse border border-gray-300 text-sm">
        <thead>
          <tr className="bg-gray-100">
            <th className="border px-4 py-2 font-normal">Sr. No.</th>
            <th className="border px-4 py-2 font-normal">Stock Ref</th>
            <th className="border px-4 py-2 font-normal">Product</th>
            <th className="border px-4 py-2 font-normal">Image</th>
            <th className="border px-4 py-2 font-normal">Quantity</th>
            <th className="border px-4 py-2 font-normal">Price</th>
            <th className="border px-4 py-2 font-normal">Product Code</th>
            <th className="border px-4 py-2 font-normal">HSN Code</th>
            {/* <th className="border px-4 py-2">GST</th> */}
            {/* <th className="border px-4 py-2">Unit</th> */}
            <th className="border px-4 py-2 font-normal">Edit</th>
            <th className="border px-4 py-2 font-normal">Delete</th>
          </tr>
        </thead>
        <tbody>
          {currentStock.map(
            ({ id, quantity, stockRef, stockId, Product }, index) => (
              <tr key={id} className="hover:bg-gray-50">
                <td className="border px-4 py-2 text-center">
                  {indexOfFirstItem + index + 1}
                </td>
                <td className="border px-4 py-2 text-center">{stockRef}</td>
                <td className="border px-4 py-2 text-center">{Product.productName}</td>
                <td className="border px-4 py-2 text-center">
                  {Product.images?.length ? (
                    <img
                      src={`${imageBaseURL}/product/${Product.images[0]}`}
                      alt={Product.productName}
                      className="w-16 h-16 object-contain"
                    />
                  ) : (
                    "-"
                  )}
                </td>
                <td className="border px-4 py-2 text-center">{quantity}</td>
                <td className="border px-4 py-2 text-center">${Product.price}</td>
                <td className="border px-4 py-2 text-center">{Product.productCode}</td>
                <td className="border px-4 py-2 text-center">{Product.hsnCode}</td>
                {/* <td className="border px-4 py-2">{Product.gst}%</td> */}
                {/* <td className="border px-4 py-2">{Product.unit}</td> */}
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
            )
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
      {isEditModalOpen && editingItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4 text-center">
              Edit Stock
            </h2>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <input
                type="text"
                name="stockRef"
                value={editingItem.stockRef}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Stock Reference Number"
              />
              <input
                type="number"
                name="quantity"
                value={editingItem.quantity}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Quantity"
              />
              <div className="flex justify-end gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditModalOpen(false);
                    setEditingItem(null);
                  }}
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

export default ProductStockMaster;
