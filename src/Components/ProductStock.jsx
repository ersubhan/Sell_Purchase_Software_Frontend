import React, { useState, useEffect } from 'react';
import Select from 'react-select';
import { FaTrash } from 'react-icons/fa';
import axios from 'axios';

const ProductStock = () => {
  const baseURL = import.meta.env.VITE_BASE_URL;

  const [stockRef, setStockRef] = useState('');
  const [products, setProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [rows, setRows] = useState([]);

  // Fetch products from backend API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const userId = localStorage.getItem('userId');
        const res = await axios.get(`${baseURL}/product/all`, { params: { userId } });
        setProducts(res.data);
      } catch (err) {
        console.error('Failed to fetch products:', err);
      }
    };
    fetchProducts();
  }, [baseURL]);

  const productOptions = products.map(p => ({
    value: p.id,
    label: `${p.productName} - ₹${p.price.toFixed(2)}`,
  }));

  const addRow = () => {
    if (!selectedProductId || quantity <= 0) {
      alert('Please select a product and enter a valid quantity.');
      return;
    }
    const p = products.find(p => p.id === selectedProductId);
    if (!p) return alert('Product not found.');
    if (rows.some(r => r.productId === selectedProductId)) {
      return alert('Product already added. Remove it first to add again.');
    }
    const newRow = {
      id: Date.now(),
      productId: p.id,
      productName: p.productName,
      hsnCode: p.hsnCode,
      uom: p.unit,
      gst: p.gst,
      quantity,
      price: p.price,
    };
    setRows(prev => [...prev, newRow]);
    setSelectedProductId(null);
    setQuantity(1);
  };

  const deleteRow = id => setRows(prev => prev.filter(r => r.id !== id));

  // Submit stock entry to backend API
  const handleSubmit = async () => {
    if (!stockRef || rows.length === 0) {
      return alert('Please enter Stock Ref. No. and add products.');
    }
    try {
      const userId = localStorage.getItem('userId');
      const payload = {
        refNumber: stockRef,
        userId: Number(userId),
        items: rows.map(r => ({ productId: r.productId, quantity: r.quantity })),
      };
      await axios.post(`${baseURL}/stock/add`, payload);
      alert('Stock entry added successfully!');
      setRows([]);
      setStockRef('');
    } catch (err) {
      console.error('Failed to submit stock entry:', err);
      alert('Error submitting stock. Try again.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto mt-12 p-6 bg-white rounded shadow">
      <h2 className="text-xl font-bold mb-4 text-center">Add Product Stock</h2>

      <div className="flex items-center gap-3 mb-10">
        <label className="block font-semibold mb-1 whitespace-nowrap">Stock Ref. No.</label>
        <input
          type="text"
          value={stockRef}
          onChange={e => setStockRef(e.target.value)}
          className="border px-3 py-2 rounded w-full"
          placeholder="Enter stock reference number"
        />
      </div>

      <div className="flex items-end gap-4 mb-4">
        <div className="flex-1">
          <label className="block font-semibold mb-1">Select Product</label>
          <Select
            options={productOptions}
            value={productOptions.find(o => o.value === selectedProductId)}
            onChange={opt => setSelectedProductId(opt ? opt.value : null)}
            placeholder="Search and select product"
            isClearable
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Quantity</label>
          <input
            type="number"
            value={quantity}
            min={1}
            onChange={e => setQuantity(Number(e.target.value))}
            className="border px-3 py-2 rounded w-24"
          />
        </div>

        <button
          onClick={addRow}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Add
        </button>
      </div>

      <table className="w-full border-collapse border border-gray-300 mb-4">
        <thead>
          {stockRef && (
            <tr>
              <th colSpan={8} className="border px-2 py-2 text-left bg-blue-50">
                <span className="font-semibold">Stock Ref. No:</span> {stockRef}
              </th>
            </tr>
          )}
          <tr className="bg-gray-100">
            <th className="border px-2 py-1">Sr. No.</th>
            <th className="border px-2 py-1">Product</th>
            <th className="border px-2 py-1">HSN Code</th>
            <th className="border px-2 py-1">UOM</th>
            <th className="border px-2 py-1">GST %</th>
            <th className="border px-2 py-1">Quantity</th>
            <th className="border px-2 py-1">Price</th>
            <th className="border px-2 py-1">Action</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={8} className="text-center text-gray-500 py-4">
                No products added yet.
              </td>
            </tr>
          ) : (
            rows.map((r, i) => (
              <tr key={r.id}>
                <td className="border px-2 py-1 text-center">{i + 1}</td>
                <td className="border px-2 py-1">{r.productName}</td>
                <td className="border px-2 py-1 text-center">{r.hsnCode}</td>
                <td className="border px-2 py-1 text-center">{r.uom}</td>
                <td className="border px-2 py-1 text-center">{r.gst}%</td>
                <td className="border px-2 py-1 text-center">{r.quantity}</td>
                <td className="border px-2 py-1 text-right">₹{r.price.toFixed(2)}</td>
                <td className="border px-2 py-1 text-center">
                  <button onClick={() => deleteRow(r.id)} title="Delete">
                    <FaTrash className="text-red-600 hover:text-red-800" />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <div className="text-center mt-7">
        <button
          onClick={handleSubmit}
          className="bg-blue-600 text-white px-24 py-2 rounded hover:bg-blue-700">
          Submit Stock
        </button>
      </div>
    </div>
  );
};

export default ProductStock;
