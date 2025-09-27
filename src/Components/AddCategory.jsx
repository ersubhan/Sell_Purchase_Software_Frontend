import React, { useState } from "react";
import axios from "axios";

const AddCategory = () => {
  const [catNm, setCatNm] = useState("");
  const [message, setMessage] = useState("");
  const baseURL = import.meta.env.VITE_BASE_URL;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const userId = localStorage.getItem("userId");

    if (!userId) {
      setMessage("❌ User not logged in.");
      return;
    }

    try {
      const res = await axios.post(`${baseURL}/category/add`, {
        catNm,
        userId,
      });
      setMessage("✅ Category added successfully.");
      setCatNm("");
    } catch (error) {
      setMessage(
        "❌ Error adding category: " +
          (error.response?.data?.message || error.message)
      );
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white shadow-md rounded-md">
      {message && <div className="mb-4 text-center">{message}</div>}

      <form onSubmit={handleSubmit}>
        <label className="block mb-2">Category Name:</label>
        <input
          type="text"
          value={catNm}
          onChange={(e) => setCatNm(e.target.value)}
          required
          className="w-full px-4 py-2 border rounded-md mb-4"
          placeholder="Enter category name"
        />

      {/* submit button  */}
      <div className="flex justify-center">
        <button
          type="submit"
          className="px-20 bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
        >
          Add Category
        </button>
        </div>
      </form>
    </div>
  );
};

export default AddCategory;
