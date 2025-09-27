import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import Pagination from "./Pagination";

const ListProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]); // Store categories
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingProduct, setEditingProduct] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [stockMap, setStockMap] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
    const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

    const getCategoryName = (categoryId) => {
    const found = categories.find((cat) => cat.id === categoryId);
    return found ? found.catNm : "-";
  };

  // pagination logic
    const filteredProducts = products.filter((product) => {
      const term = searchTerm.toLowerCase();
      const categoryName = getCategoryName(product.category)?.toLowerCase() || "";
      return (
        product.productName.toLowerCase().includes(term) ||
        product.productCode?.toLowerCase().includes(term) ||
        categoryName.includes(term)
      );
    });

    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentProducts = filteredProducts.slice(indexOfFirstItem, indexOfLastItem);


  const baseURL = import.meta.env.VITE_BASE_URL;
  const imageBaseURL = import.meta.env.VITE_IMAGE_BASE_URL;

  const fetchStocks = async () => {
    try {
      const userId = localStorage.getItem("userId");
      const res = await axios.get(`${baseURL}/stock/all`, {
        params: { userId },
      });

      // Build a map: productId -> { quantity, stockId, refNumber }
      const map = {};
      res.data.forEach((stock) => {
        stock.StockItems.forEach((item) => {
          map[item.productId] = {
            quantity: item.quantity,
            stockId: stock.id,
            refNumber: stock.refNumber,
          };
        });
      });

      setStockMap(map);
    } catch (err) {
      console.error("Failed to load stock", err);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const userId = localStorage.getItem("userId");

      if (!userId) {
        setError("User not logged in.");
        setLoading(false);
        return;
      }

      const res = await axios.get(`${baseURL}/product/all`, {
        params: { userId },
      });

      const sorted = res.data.sort((a, b) => a.id - b.id);
      setProducts(sorted);
      setError("");
    } catch (err) {
      setError("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const userId = localStorage.getItem("userId");
      if (!userId) {
        console.error("User not logged in.");
        return;
      }

      const res = await axios.get(`${baseURL}/category/all`, {
        params: { userId }, // send userId as query param
      });

      setCategories(res.data);
    } catch (err) {
      console.error("Failed to load categories", err.response || err);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchStocks();
  }, []);


  const handleImageClick = (image) => {
    setSelectedImage(image);
    setIsImageModalOpen(true);
  };

  const closeImageModal = () => {
    setSelectedImage(null);
    setIsImageModalOpen(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?"))
      return;

    try {
      await axios.delete(`${baseURL}/product/delete/${id}`);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      alert("Failed to delete product");
    }
  };

  const handleEdit = (id) => {
    const product = products.find((p) => p.id === id);
    setEditingProduct(product);
    setIsEditModalOpen(true);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditingProduct((prev) => ({
      ...prev,
      [name]: name === "category" ? parseInt(value) : value,
    }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const { id, productName, price, productCode, hsnCode, category } =
      editingProduct;

    // Use category id for backend update
    const payload = {
      category,
      productName,
      price,
      productCode,
      hsnCode,
    };

    try {
      await axios.put(`${baseURL}/product/edit/${id}`, payload);
      setProducts((prev) =>
        prev.map((prod) => (prod.id === id ? { ...prod, ...payload } : prod))
      );
      alert("Product updated successfully");
      setIsEditModalOpen(false);
      setEditingProduct(null);
    } catch (err) {
      console.error(err);
      alert("Failed to update product");
    }
  };

  const closeModal = () => {
    setIsEditModalOpen(false);
    setEditingProduct(null);
  };

  if (loading) return <p>Loading products...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="max-w-6xl mx-auto mt-10 p-6 bg-white shadow-md rounded-md page-firm-list">
      {/* Top Controls */}
    <div className="flex flex-wrap items-center justify-between mb-4 border-b pb-6">
      {/* Show Entries */}
      <div className="flex items-center gap-2">
        <label className="font-medium">Show</label>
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

      {/* Search Bar */}
        <div className="flex items-center gap-2 justify-end w-full sm:w-auto mt-2 sm:mt-0">
          <label htmlFor="search" className="font-medium whitespace-nowrap">
            Search:
          </label>
          <input
            id="search"
            type="text"
            placeholder="name, category or code"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="border border-gray-300 px-2 py-1 rounded w-full max-w-md text-sm"
          />
        </div>
    </div>

      {/* Added wrapper for horizontal scroll */}
      <div className="overflow-x-auto border border-gray-300 rounded mt-10">
        <table className="min-w-full table-auto border-collapse border border-gray-300 text-xs">
          <thead className="bg-gray-100 text-sm">
            <tr>
              <th className="border px-4 py-2 whitespace-nowrap font-normal">Sr. No.</th>
              <th className="border px-4 py-2 font-normal">Image</th>
              <th className="border px-4 py-2 whitespace-nowrap font-normal">Product Name</th>
              <th className="border px-4 py-2 font-normal">Category</th>
              <th className="border px-4 py-2 font-normal">Description</th>
              <th className="border px-4 py-2 font-normal">Price</th>
              {/* <th className="border px-4 py-2">Stock</th> */}
              <th className="border px-4 py-2 whitespace-nowrap font-normal">Product Code</th>
              <th className="border px-4 py-2 whitespace-nowrap font-normal">HSN Code</th>
              <th className="border px-4 py-2 font-normal">GST</th>
              <th className="border px-4 py-2 font-normal">UOM</th>
              <th className="border px-4 py-2 font-normal">Quantity</th>
              <th className="border px-4 py-2 font-normal">Edit</th>
              <th className="border px-4 py-2 font-normal">Delete</th>
            </tr>
          </thead>
          <tbody>
            {currentProducts.length === 0 ? (
              <tr>
                <td colSpan="13" className="text-center py-4">
                  No products found.
                </td>
              </tr>
            ) : (
              currentProducts.map(
                (
                  {
                    id,
                    productName,
                    category,
                    description,
                    price,
                    productCode,
                    hsnCode,
                    gst,
                    unit,
                    images,
                    totalQuantity,
                  },
                  index
                ) => (
                  <tr key={id} className="hover:bg-gray-50">
                    <td className="border px-4 py-2 text-center">
                      {indexOfFirstItem + index + 1}
                    </td>
                    <td className="border px-4 py-2">
                      {images && images.length > 0 ? (
                        <img
                          src={`${imageBaseURL}/product/${images[0]}`}
                          alt={productName}
                          className="w-16 h-auto object-contain cursor-pointer hover:scale-105 transition"
                          onClick={() =>
                            handleImageClick(`${imageBaseURL}/product/${images[0]}`)
                          }
                        />
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="border px-4 py-2">{productName}</td>
                    <td className="border px-4 py-2">
                      {getCategoryName(category)}
                    </td>
                    <td className="border px-4 py-2">{description}</td>
                    <td className="border px-4 py-2">{price}</td>
                    {/* <td className="border px-4 py-2">
                      {stockMap[id]?.quantity ?? "-"}
                    </td> */}
                    <td className="border px-4 py-2">{productCode}</td>
                    <td className="border px-4 py-2">{hsnCode}</td>
                    <td className="border px-4 py-2">{gst}</td>
                    <td className="border px-4 py-2">{unit}</td>
                    <td className="border px-4 py-2">{totalQuantity}</td>
                    <td className="border px-4 py-2 text-center">
                      <button
                        onClick={() => handleEdit(id)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <FiEdit size={16} />
                      </button>
                    </td>
                    <td className="border px-4 py-2 text-center">
                      <button
                        onClick={() => handleDelete(id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </td>
                  </tr>
                )
              )
            )}
          </tbody>
        </table>
        </div>

        {totalPages > 1 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(page) => setCurrentPage(page)}
          />
        )}
      

      {/* Edit Modal */}
      {isEditModalOpen && editingProduct && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-lg shadow-md w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4 text-center">
              Edit Product
            </h2>
            <form onSubmit={handleEditSubmit} className="space-y-4 text-sm">
              <input
                type="text"
                name="productName"
                value={editingProduct.productName}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Product Name"
                required
              />
              <input
                type="number"
                name="price"
                value={editingProduct.price}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Price"
                min="0"
                step="0.01"
                required
              />
              <input
                type="number"
                name="stock"
                value={editingProduct.stock}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Stock"
                min="0"
                required
              />
              <input
                type="text"
                name="hsnCode"
                value={editingProduct.hsnCode}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="HSN Code"
                required
              />
              <select
                name="category"
                value={editingProduct.category}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                required
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.catNm}
                  </option>
                ))}
              </select>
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
              alt="Full Size"
              className="max-w-full max-h-[80vh] object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ListProducts;
