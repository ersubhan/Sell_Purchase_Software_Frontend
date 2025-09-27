import React, { useEffect, useState } from "react";
import axios from "axios";

const AddProduct = () => {
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    category: "",
    productName: "",
    price: "",
    productCode: "",
    hsnCode: "",
    description: "",
    gst: "",
    unit: "",
    image: null,
  });
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const baseURL = import.meta.env.VITE_BASE_URL;

  // Fetch categories from API
  useEffect(() => {
    const fetchCategories = async () => {
      const userId = localStorage.getItem("userId");
      if (!userId) {
        setError("User not logged in.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await axios.get(`${baseURL}/category/all`, {
          params: { userId },
        });

        const sortedCategories = response.data.sort((a, b) => a.id - b.id);
        setCategories(sortedCategories);
        setError("");
      } catch (err) {
        setError("Failed to load categories");
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, [baseURL]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleImageChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      image: e.target.files,
    }));
  };

  const userId = localStorage.getItem("userId");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!userId) {
      setIsSuccess(false);
      setMessage("❌ User not logged in.");
      return;
    }

    try {
      const data = new FormData();
      data.append("category", formData.category);
      data.append("productName", formData.productName);
      data.append("price", formData.price);
      data.append("productCode", formData.productCode);
      data.append("hsnCode", formData.hsnCode);
      data.append("description", formData.description);
      data.append("gst", formData.gst);
      data.append("unit", formData.unit);
      data.append("userId", userId);

      if (formData.image && formData.image.length > 0) {
        for (let i = 0; i < formData.image.length; i++) {
          data.append("image", formData.image[i]);
        }
      }

      const response = await axios.post(`${baseURL}/product/add`, data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setIsSuccess(true);
      setMessage("✅ Product added successfully!");
      setFormData({
        category: "",
        productName: "",
        price: "",
        productCode: "",
        hsnCode: "",
        description: "",
        gst: "",
        unit: "",
        image: null,
      });
      console.log("Product Add Response:", response.data);
    } catch (error) {
      setIsSuccess(false);
      setMessage(
        "❌ Failed to add product: " +
          (error.response?.data?.message || error.message)
      );
      console.error("Add Product Error:", error);
    }
  };

  return (
    <div className="max-w-5xl mx-auto mt-10 p-6 bg-white shadow-md rounded-md">
      {message && (
        <div
          className={`mb-6 text-center font-medium ${
            isSuccess ? "text-green-600" : "text-red-600"
          }`}
        >
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Row 1: Category & Product Name */}
        <div className="flex gap-10 mb-6">
          {/* Category */}
          <div className="flex items-center justify-between gap-4 w-1/2">
            <label htmlFor="category" className="w-32 text-left">
              Category:
            </label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              className="flex-1 px-2 py-1 border border-gray-300 rounded-md text-start"
            >
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.catNm}
                </option>
              ))}
            </select>
          </div>

          {/* Product Name */}
          <div className="flex items-center justify-between gap-4 w-1/2">
            <label
              htmlFor="productName"
              className="w-32 text-left whitespace-nowrap"
            >
              Product Name:
            </label>
            <input
              type="text"
              id="productName"
              name="productName"
              value={formData.productName}
              onChange={handleChange}
              placeholder="Enter product name"
              required
              className="flex-1 px-2 py-1 border border-gray-300 rounded-md text-start"
            />
          </div>
        </div>

        {/* Row 2: Price & Product Code */}
        <div className="flex gap-10 mb-6">
          {/* Price */}
          <div className="flex items-center justify-between gap-4 w-1/2">
            <label htmlFor="price" className="w-32 text-left">
              Price:
            </label>
            <input
              type="number"
              id="price"
              name="price"
              value={formData.price}
              onChange={handleChange}
              placeholder="Enter product price"
              required
              min="0"
              step="0.01"
              className="flex-1 px-2 py-1 border border-gray-300 rounded-md text-start"
            />
          </div>

          {/* Product Code */}
          <div className="flex items-center justify-between gap-4 w-1/2">
            <label
              htmlFor="productCode"
              className="w-32 text-left whitespace-nowrap"
            >
              Product Code:
            </label>
            <input
              type="text"
              id="productCode"
              name="productCode"
              value={formData.productCode}
              onChange={handleChange}
              placeholder="Enter product code"
              required
              className="flex-1 px-2 py-1 border border-gray-300 rounded-md text-start"
            />
          </div>
        </div>

        {/* Row 3: GST & Unit of Measurement */}
        <div className="flex gap-10 mb-6">
          {/* GST */}
          <div className="flex items-center justify-between gap-4 w-1/2">
            <label htmlFor="gst" className="w-32 text-left">
              GST:
            </label>
            <select
              id="gst"
              name="gst"
              value={formData.gst}
              onChange={handleChange}
              required
              className="flex-1 px-2 py-1 border border-gray-300 rounded-md text-start"
            >
              <option value="">Select GST</option>
              <option value="3">3%</option>
              <option value="5">5%</option>
              <option value="12">12%</option>
              <option value="18">18%</option>
              <option value="28">28%</option>
            </select>
          </div>

          {/* Unit of Measurement */}
          <div className="flex items-center justify-between gap-4 w-1/2">
            <label htmlFor="unit" className="w-32 text-left whitespace-nowrap">
              UOM :
            </label>
            <select
              id="unit"
              name="unit"
              value={formData.unit}
              onChange={handleChange}
              required
              className="flex-1 px-2 py-1 border border-gray-300 rounded-md text-start"
            >
              <option value="">Select Unit Of Measurement</option>
              <option value="PCS">PCS</option>
              <option value="LTR">LTR</option>
              <option value="KG">KG</option>
              <option value="SET">SET</option>
              <option value="METER">METER</option>
              <option value="QTY">QTY</option>
              <option value="RFT">RFT</option>
              <option value="KW">KW</option>
            </select>
          </div>
        </div>

        {/* Row 4: HSN Code & Image Upload */}
        <div className="flex gap-10 mb-6">
          {/* HSN Code */}
          <div className="flex items-center justify-between gap-4 w-1/2">
            <label
              htmlFor="hsnCode"
              className="w-32 text-left whitespace-nowrap"
            >
              HSN Code:
            </label>
            <input
              type="text"
              id="hsnCode"
              name="hsnCode"
              value={formData.hsnCode}
              onChange={handleChange}
              placeholder="Enter HSN code"
              required
              className="flex-1 px-2 py-1 border border-gray-300 rounded-md text-start"
            />
          </div>

          {/* Image Upload */}
          <div className="flex items-center justify-between gap-4 w-1/2">
            <label
              htmlFor="imageUpload"
              className="w-32 text-left whitespace-nowrap"
            >
              Image:
            </label>
            <input
              type="file"
              id="imageUpload"
              name="image"
              accept="image/*"
              multiple
              onChange={handleImageChange}
              className="flex-1 px-2 py-1 bg-white text-start"
            />
          </div>
        </div>

        {/* Product Description */}
        <div className="mb-6 flex justify-between items-start gap-4">
          <label
            htmlFor="productDescription"
            className="w-32 text-left mt-1 whitespace-nowrap"
          >
            Description:
          </label>
          <textarea
            id="productDescription"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Enter product description"
            rows={3}
            className="flex-1 px-2 py-1 border border-gray-300 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 text-start"
          ></textarea>
        </div>

        {/* Submit Button */}
        <div className="flex justify-center">
          <button
            type="submit"
            className="mt-4 px-32 bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition duration-200"
          >
            Add Product
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddProduct;
