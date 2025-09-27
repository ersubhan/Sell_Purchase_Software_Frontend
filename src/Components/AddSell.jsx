import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaTrash } from "react-icons/fa";
import Select from "react-select";
import { useNavigate } from "react-router-dom";

const AddSell = () => {
  const baseURL = import.meta.env.VITE_BASE_URL;

  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [customers, setCustomers] = useState([]);
  const [firms, setFirms] = useState([]);
  const [products, setProducts] = useState([]);
  const [isGstApplicable, setIsGstApplicable] = useState(true);
  const [selectedFirm, setSelectedFirm] = useState(null);
  const [invoicePrefix, setInvoicePrefix] = useState("");
  const [selectedFirmObj, setSelectedFirmObj] = useState(null);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    customerId: "",
    productId: "",
    quantity: 1,
    discount: 0,
    gst: 0,
  });

  const [rows, setRows] = useState([]);

  useEffect(() => {
    if (selectedFirmObj) {
      const rawPrefix = isGstApplicable
        ? selectedFirmObj.saleEntryInitialGST
        : selectedFirmObj.saleEntryInitialNoGST;

      // Handle fallback if prefix is "-"
      const cleanedPrefix = rawPrefix && rawPrefix !== "-" ? rawPrefix : "INV";
      setInvoicePrefix(cleanedPrefix);
    }
  }, [isGstApplicable, selectedFirmObj]);

  useEffect(() => {
    const fetchInvoicePreview = async () => {
      try {
        const res = await axios.get(`${baseURL}/invoice/preview`, {
          params: { prefix: invoicePrefix },
        });
        setInvoiceNumber(res.data.invoiceNumber);
      } catch (err) {
        console.error("Failed to fetch invoice preview:", err);
        alert("Could not fetch invoice number. Please try again later.");
      }
    };

    if (invoicePrefix) {
      fetchInvoicePreview();
    }
  }, [invoicePrefix, baseURL]);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const userId = localStorage.getItem("userId");
        const res = await axios.get(`${baseURL}/customer/all`, {
          params: { userId },
        });
        setCustomers(res.data);
      } catch (err) {
        console.error("Failed to fetch customers:", err);
      }
    };

    const fetchProducts = async () => {
      try {
        const userId = localStorage.getItem("userId");
        const res = await axios.get(`${baseURL}/product/all`, {
          params: { userId },
        });
        setProducts(res.data);
      } catch (err) {
        console.error("Failed to fetch products:", err);
      }
    };

    const fetchFirms = async () => {
      try {
        const userId = localStorage.getItem("userId");
        const res = await axios.get(`${baseURL}/firm/all`, {
          params: { userId },
        });
        setFirms(res.data);
      } catch (err) {
        console.error("Failed to fetch firms:", err);
      }
    };

    fetchFirms();
    fetchCustomers();
    fetchProducts();
  }, [baseURL]);

  const usedCustomerIds = rows.map((r) => r.customerId);
  const usedProductIds = rows.map((r) => r.productId);

  const customerOptions = customers
    .filter((c) => !usedCustomerIds.includes(c.id))
    .map((c) => ({
      value: c.id,
      label: `${c.name} (${c.mobile})`,
    }));

  const firmOptions = firms.map((firm) => ({
    value: firm.id,
    label: `${firm.firmName} (${firm.contact})`,
  }));

  const productOptions = products
    .filter((p) => !usedProductIds.includes(p.id))
    .map((p) => ({
      value: p.id,
      label: `${p.productName} - ₹${p.price.toFixed(2)}`,
    }));

  const selectedCustomer = customers.find(
    (c) => c.id === Number(form.customerId)
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: [
        "quantity",
        "discount",
        "gst",
        "productId",
        "customerId",
      ].includes(name)
        ? Number(value)
        : value,
    }));
  };

  const addRow = () => {
    if (!form.customerId || !form.productId || form.quantity <= 0) {
      alert(
        "Please select customer, product and enter quantity greater than 0"
      );
      return;
    }

    const product = products.find((p) => p.id === Number(form.productId));
    const customer = customers.find((c) => c.id === Number(form.customerId));
    if (!product || !customer) {
      alert("Product or Customer not found");
      return;
    }

    const priceBeforeDiscount = product.price * form.quantity;
    const discountAmount = (priceBeforeDiscount * form.discount) / 100;
    const priceAfterDiscount = priceBeforeDiscount - discountAmount;
    const gstAmount = isGstApplicable
      ? (priceAfterDiscount * form.gst) / 100
      : 0;
    const totalPrice = priceAfterDiscount + gstAmount;

    // GST Splitting logic
    let cgst = null;
    let sgst = null;
    let igst = null;

    if (isGstApplicable) {
      if (customer.stateType === "in_state") {
        cgst = form.gst / 2;
        sgst = form.gst / 2;
      } else if (customer.stateType === "out_of_state") {
        igst = form.gst;
      }
    }

    const newRow = {
      id: Date.now(),
      customerId: customer.id,
      customerName: customer.name,
      firmName: firms.name,
      productId: product.id,
      productName: product.productName,
      quantity: form.quantity,
      price: product.price,
      discount: form.discount,
      gst: isGstApplicable ? form.gst : 0,
      cgst,
      sgst,
      igst,
      totalPrice,
    };

    setRows((prev) => [...prev, newRow]);

    // Reset form
    setForm((prev) => ({
      ...prev,
      productId: "",
      quantity: 1,
      discount: 0,
      gst: 0,
    }));
  };

  const deleteRow = (id) => {
    setRows((prev) => {
      const deletedRow = prev.find((row) => row.id === id);
      const updatedRows = prev.filter((row) => row.id !== id);

      // Only reset customerId if this was the *last* row for that customer
      const hasOtherRowsForCustomer = updatedRows.some(
        (row) => row.customerId === deletedRow.customerId
      );
      if (!hasOtherRowsForCustomer) {
        setForm((prevForm) => ({ ...prevForm, customerId: "" }));
      }

      // Also reset productId if needed
      if (deletedRow?.productId === form.productId) {
        setForm((prevForm) => ({ ...prevForm, productId: "" }));
      }

      return updatedRows;
    });
  };

  const handleSubmit = async () => {
    if (!form.customerId || rows.length === 0 || !selectedFirm) {
      alert("Please select a customer, firm and add at least one product.");
      return;
    }

    try {
      const userId = localStorage.getItem("userId");

      const billData = {
        date,
        invoiceNumber,
        invoicePrefix,
        customerId: form.customerId,
        gstApplicable: isGstApplicable,
        firmId: selectedFirm,
        userId: Number(userId),
        items: rows.map((row) => ({
          productId: row.productId,
          quantity: row.quantity,
          price: row.price,
          discount: row.discount,
          gst: isGstApplicable ? row.gst : 0,
          cgst: isGstApplicable ? row.cgst : null,
          sgst: isGstApplicable ? row.sgst : null,
          igst: isGstApplicable ? row.igst : null,
          totalPrice: row.totalPrice,
          userId: Number(userId),
        })),
        totalAmount: totalSum,
        totalDiscount: totalDiscountAmount,
        totalGST: totalGSTAmount,
      };

      await axios.post(`${baseURL}/sell/create-bill`, billData);

      alert("Bill submitted successfully!");
      setRows([]);
      setForm({
        customerId: "",
        productId: "",
        quantity: 1,
        discount: 0,
        gst: 0,
      });

      await axios.get(`${baseURL}/invoice/generate`, {
        params: {
          prefix: invoicePrefix,
        },
      });
    } catch (error) {
      console.error("Error submitting bill:", error);

      const backendMessage =
        error.response?.data?.message ||
        "Failed to submit bill. Please try again.";

      alert(backendMessage); // 👈 This shows the backend message (e.g. stock error)
    }
  };

  const totalSum = rows.reduce((sum, row) => sum + row.totalPrice, 0);

  // Total before any discount
  const totalBeforeDiscount = rows.reduce(
    (sum, row) => sum + row.price * row.quantity,
    0
  );

  // Total discount in ₹
  const totalDiscountAmount = rows.reduce((sum, row) => {
    const productTotal = row.price * row.quantity;
    return sum + (productTotal * row.discount) / 100;
  }, 0);

  // Total discount in %
  const totalDiscountPercentage = totalBeforeDiscount
    ? (totalDiscountAmount / totalBeforeDiscount) * 100
    : 0;

  // Total GST in ₹
  const totalGSTAmount = isGstApplicable
    ? rows.reduce((sum, row) => {
        const productTotal = row.price * row.quantity;
        const discount = (productTotal * row.discount) / 100;
        const afterDiscount = productTotal - discount;
        const gst = (afterDiscount * (row.gst ?? 0)) / 100;
        return sum + gst;
      }, 0)
    : 0;

  // Total GST in %
  const totalAfterDiscount = totalBeforeDiscount - totalDiscountAmount;
  const totalGSTPercentage = totalAfterDiscount
    ? (totalGSTAmount / totalAfterDiscount) * 100
    : 0;

  return (
    <div className="max-w-5xl mx-auto p-6 bg-white rounded-lg">
      {/* Top Form */}
      <div className="mb-6 border-b pb-6">
        <div className="flex justify-between mb-10 border-b pb-4">
          <div className="flex items-center gap-2">
            <label className="block mb-1">Date :</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="border px-2 py-1 rounded"
            />
          </div>

          <div className="flex items-center gap-2">
            <label className="block mb-1">Invoice Number :</label>
            <input
              type="text"
              value={invoiceNumber}
              readOnly
              className="border px-2 py-1 rounded bg-gray-100"
            />
          </div>
        </div>

        <div className="mb-10 flex justify-between gap-8">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <label className="block mb-1">Firm :</label>
              <Select
                className="w-80"
                value={firmOptions.find((opt) => opt.value === selectedFirm)}
                onChange={(selectedOption) => {
                  const firmId = selectedOption ? selectedOption.value : null;
                  setSelectedFirm(firmId);

                  const firmObj = firms.find((f) => f.id === firmId);
                  setSelectedFirmObj(firmObj || null);

                  if (firmObj) {
                    const rawPrefix = isGstApplicable
                      ? firmObj.saleEntryInitialGST
                      : firmObj.saleEntryInitialNoGST;

                    const cleanedPrefix =
                      rawPrefix && rawPrefix !== "-" ? rawPrefix : "INV";
                    setInvoicePrefix(cleanedPrefix);
                  } else {
                    setInvoicePrefix("");
                  }
                }}
                options={firmOptions}
                placeholder="Search and select firm"
                isClearable
              />
            </div>
            <button
              onClick={() => navigate("/firm")}
              type="button"
              className="bg-blue-600 text-white px-3 py-2 rounded hover:bg-blue-700"
            >
              New
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2">
              <label className="block mb-1">Customer :</label>
              <Select
                className="w-80"
                value={customerOptions.find(
                  (opt) => opt.value === form.customerId
                )}
                onChange={(selectedOption) =>
                  setForm((prev) => ({
                    ...prev,
                    customerId: selectedOption ? selectedOption.value : "",
                  }))
                }
                options={customerOptions}
                isDisabled={rows.length > 0}
                placeholder="Search and select customer"
                isClearable
              />
            </div>
            <button
              onClick={() => navigate("/customers")}
              type="button"
              className="bg-blue-600 text-white px-3 py-2 rounded hover:bg-blue-700"
            >
              New
            </button>
          </div>
        </div>

        {/* GST Toggle */}
        <div className="mb-6 flex items-center gap-4">
          <label>GST Option:</label>
          <label className="flex items-center gap-1">
            <input
              type="radio"
              checked={isGstApplicable}
              onChange={() => setIsGstApplicable(true)}
            />
            With GST
          </label>
          <label className="flex items-center gap-1">
            <input
              type="radio"
              checked={!isGstApplicable}
              onChange={() => setIsGstApplicable(false)}
            />
            Without GST
          </label>
        </div>

        <div className="flex gap-4 mb-4">
          <div className="flex-1">
            <label className="block font-semibold mb-1">Product:</label>
            <Select
              value={
                productOptions.find((opt) => opt.value === form.productId) ||
                null
              }
              onChange={(selectedOption) =>
                setForm((prev) => ({
                  ...prev,
                  productId: selectedOption ? selectedOption.value : "",
                }))
              }
              options={productOptions}
              placeholder="Search and select product"
              isClearable
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={() => navigate("/products")}
              type="button"
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              New Product
            </button>
          </div>

          <div>
            <label className="block font-semibold mb-1">Quantity:</label>
            <input
              type="number"
              name="quantity"
              value={form.quantity}
              min={1}
              onChange={handleChange}
              className="w-20 border px-3 py-2 rounded"
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Discount %:</label>
            <input
              type="number"
              name="discount"
              value={form.discount}
              min={0}
              max={100}
              onChange={handleChange}
              className="w-20 border px-3 py-2 rounded"
            />
          </div>

          {isGstApplicable && (
            <div>
              <label className="block font-semibold mb-1">GST %:</label>
              <input
                type="number"
                name="gst"
                value={form.gst}
                min={0}
                max={100}
                onChange={handleChange}
                className="w-20 border px-3 py-2 rounded"
              />
            </div>
          )}

          <div className="flex items-end">
            <button
              onClick={addRow}
              type="button"
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Add
            </button>
          </div>
        </div>
      </div>

      <table className="w-full border-collapse border border-gray-300 mb-4">
        <thead>
          <tr className="bg-gray-100">
            <th className="border px-2 py-1 font-normal">Sr. No.</th>
            <th className="border px-2 py-1 font-normal">Product</th>
            <th className="border px-2 py-1 font-normal">Quantity</th>
            <th className="border px-2 py-1 font-normal">Price</th>
            <th className="border px-2 py-1 font-normal">Discount %</th>
            {isGstApplicable && selectedCustomer?.stateType === "in_state" && (
              <>
                <th className="border px-2 py-1 font-normal">CGST %</th>
                <th className="border px-2 py-1 font-normal">SGST %</th>
              </>
            )}
            {isGstApplicable &&
              selectedCustomer?.stateType === "out_of_state" && (
                <th className="border px-2 py-1 font-normal">IGST %</th>
              )}
            <th className="border px-2 py-1 font-normal">Total Price</th>
            <th className="border px-2 py-1 font-normal">Action</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={9} className="text-center p-4 text-gray-500">
                No entries added yet.
              </td>
            </tr>
          ) : (
            rows.map((row, idx) => (
              <tr key={row.id}>
                <td className="border px-2 py-1 text-center">{idx + 1}</td>
                <td className="border px-2 py-1">{row.productName}</td>
                <td className="border px-2 py-1 text-center">{row.quantity}</td>
                <td className="border px-2 py-1 text-right">
                  ₹ {row.price.toFixed(2)}
                </td>
                <td className="border px-2 py-1 text-center">
                  {row.discount}%
                </td>
                {isGstApplicable &&
                  selectedCustomer?.stateType === "in_state" && (
                    <>
                      <td className="border px-2 py-1 text-center">
                        {(row.gst ?? 0) / 2}%
                      </td>
                      <td className="border px-2 py-1 text-center">
                        {(row.gst ?? 0) / 2}%
                      </td>
                    </>
                  )}
                {isGstApplicable &&
                  selectedCustomer?.stateType === "out_of_state" && (
                    <td className="border px-2 py-1 text-center">
                      {row.gst ?? 0}%
                    </td>
                  )}

                <td className="border px-2 py-1 text-right">
                  ₹ {row.totalPrice.toFixed(2)}
                </td>
                <td className="border px-2 py-1 text-center">
                  <button onClick={() => deleteRow(row.id)} title="Delete">
                    <FaTrash className="text-red-600 hover:text-red-800 cursor-pointer" />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <div className="text-right font-semibold text-sm p-2 bg-blue-50 text-green-600">
        Total Discount: ₹ {totalDiscountAmount.toFixed(2)} (
        {totalDiscountPercentage.toFixed(2)}%)
      </div>

      {isGstApplicable && (
        <div className="text-right font-semibold text-sm p-2 bg-blue-50 text-green-600">
          Total GST: ₹ {totalGSTAmount.toFixed(2)} (
          {totalGSTPercentage.toFixed(2)}%)
        </div>
      )}

      <div className="text-right font-semibold text-lg p-2 bg-blue-50">
        Total Amount: ₹ {(totalAfterDiscount + totalGSTAmount).toFixed(2)}
      </div>

      <div className="text-right mt-4">
        <button
          onClick={handleSubmit}
          className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
        >
          Submit Invoice
        </button>
      </div>
    </div>
  );
};

export default AddSell;
