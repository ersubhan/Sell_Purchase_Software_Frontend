import React, { useEffect, useState } from "react";
import axios from "axios";
import Select from "react-select";
import { FaTrash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const AddPurchase = () => {
  const baseURL = import.meta.env.VITE_BASE_URL;

  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [purchaseCustomers, setPurchaseCustomers] = useState([]);
  const [firms, setFirms] = useState([]);
  const [products, setProducts] = useState([]);
  const [isGstApplicable, setIsGstApplicable] = useState(true);
  const [selectedFirm, setSelectedFirm] = useState(null);
  const selectedFirmObj = firms.find((firm) => firm.id === selectedFirm);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    purchaseCustomerId: "",
    productId: "",
    quantity: 1,
    discount: 0,
    gst: 0,
  });

  const [rows, setRows] = useState([]);

  useEffect(() => {
    const userId = localStorage.getItem("userId");

    const fetchPurchaseCustomers = async () => {
      try {
        const res = await axios.get(`${baseURL}/purchase-party/all`, {
          params: { userId },
        });
        setPurchaseCustomers(res.data);
      } catch (err) {
        console.error("Failed to fetch purchase customers:", err);
      }
    };

    const fetchProducts = async () => {
      try {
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
        const res = await axios.get(`${baseURL}/firm/all`, {
          params: { userId },
        });
        setFirms(res.data);
      } catch (err) {
        console.error("Failed to fetch firms:", err);
      }
    };

    fetchPurchaseCustomers();
    fetchProducts();
    fetchFirms();
  }, [baseURL]);

  const usedCustomerIds = rows.map((r) => r.purchaseCustomerId);
  const usedProductIds = rows.map((r) => r.productId);

  const purchaseCustomerOptions = purchaseCustomers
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

  const selectedPurchaseCustomer = purchaseCustomers.find(
    (c) => c.id === Number(form.purchaseCustomerId)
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
        "purchaseCustomerId",
      ].includes(name)
        ? value === ""
          ? ""
          : Number(value)
        : value,
    }));
  };

  const addRow = () => {
    if (!form.purchaseCustomerId || !form.productId || form.quantity <= 0) {
      alert(
        "Please select purchase customer, product and enter valid quantity."
      );
      return;
    }

    const product = products.find((p) => p.id === Number(form.productId));
    const customer = purchaseCustomers.find(
      (c) => c.id === Number(form.purchaseCustomerId)
    );

    const priceBeforeDiscount = product.price * form.quantity;
    const discountAmount = (priceBeforeDiscount * form.discount) / 100;
    const priceAfterDiscount = priceBeforeDiscount - discountAmount;
    const gstAmount = isGstApplicable
      ? (priceAfterDiscount * form.gst) / 100
      : 0;
    const totalPrice = priceAfterDiscount + gstAmount;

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
      purchaseCustomerId: customer.id,
      customerName: customer.name,
      firmName: selectedFirmObj ? selectedFirmObj.firmName : "",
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
      const updatedRows = prev.filter((row) => row.id !== id);
      const deletedRow = prev.find((row) => row.id === id);
      if (deletedRow) {
        const hasOtherRows = updatedRows.some(
          (row) => row.purchaseCustomerId === deletedRow.purchaseCustomerId
        );
        if (!hasOtherRows) {
          setForm((prevForm) => ({ ...prevForm, purchaseCustomerId: "" }));
        }
        if (deletedRow.productId === form.productId) {
          setForm((prevForm) => ({ ...prevForm, productId: "" }));
        }
      }
      return updatedRows;
    });
  };

  const totalBeforeDiscount = rows.reduce(
    (sum, row) => sum + row.price * row.quantity,
    0
  );
  const totalDiscountAmount = rows.reduce((sum, row) => {
    const productTotal = row.price * row.quantity;
    return sum + (productTotal * row.discount) / 100;
  }, 0);
  const totalAfterDiscount = totalBeforeDiscount - totalDiscountAmount;
  const totalGSTAmount = isGstApplicable
    ? rows.reduce((sum, row) => {
        const productTotal = row.price * row.quantity;
        const discount = (productTotal * row.discount) / 100;
        const afterDiscount = productTotal - discount;
        const gst = (afterDiscount * (row.gst ?? 0)) / 100;
        return sum + gst;
      }, 0)
    : 0;
  const totalAmount = totalAfterDiscount + totalGSTAmount;

  const checkDuplicateInvoiceNumber = async () => {
    if (!invoiceNumber.trim()) return;

    try {
      const res = await axios.get(
        `${baseURL}/purchase/check-invoice/${invoiceNumber}`
      );
      if (res.data.exists) {
        alert("Invoice number already exists. Please enter a unique number.");
        setInvoiceNumber(""); // Clear duplicate invoice number
      }
    } catch (err) {
      console.error("Error checking invoice number:", err);
      alert("Failed to check invoice number. Try again.");
    }
  };

  const handleSubmit = async () => {
    if (!invoiceNumber) {
      alert("Invoice number is required.");
      return;
    }

    if (!form.purchaseCustomerId || rows.length === 0 || !selectedFirm) {
      alert(
        "Please select a purchase customer, firm and add at least one product."
      );
      return;
    }

    try {
      const checkRes = await axios.get(
        `${baseURL}/purchase/check-invoice/${invoiceNumber}`
      );
      if (checkRes.data.exists) {
        alert("Invoice number already exists. Please enter a unique number.");
        return;
      }
    } catch (err) {
      console.error("Error checking invoice number:", err);
      alert("Could not verify invoice number. Please try again.");
      return;
    }

    const userId = localStorage.getItem("userId");

    const billData = {
      invoiceNumber,
      date,
      purchasePartyId: form.purchaseCustomerId,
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
      totalAmount,
      totalDiscount: totalDiscountAmount,
      totalGST: totalGSTAmount,
    };

    try {
      await axios.post(`${baseURL}/purchase/create-bill`, billData);
      alert("Purchase bill submitted successfully!");

      // Reset all form states here
      setRows([]);
      setForm({
        purchaseCustomerId: "",
        productId: "",
        quantity: 1,
        discount: 0,
        gst: 0,
      });
      setSelectedFirm("");
      setInvoiceNumber("");
      setDate("");
      setIsGstApplicable(true);
    } catch (error) {
      console.error("Error submitting purchase bill:", error);
      alert("Failed to submit purchase bill. Please try again.");
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6 bg-white rounded-lg">
      {/* Top Info */}
      <div className="mb-6 border-b pb-6">
        <div className="flex justify-between mb-4 border-b pb-4">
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
            <label className="block mb-1">Invoice Number:</label>
            <input
              type="text"
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
              onBlur={checkDuplicateInvoiceNumber}
              className="border px-2 py-1 rounded"
            />
          </div>
        </div>

        <div className="mb-10 mt-10 flex justify-between gap-8">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2">
              <label className="block mb-1 whitespace-nowrap">Firm :</label>
              <Select
                className="w-80"
                value={firmOptions.find((opt) => opt.value === selectedFirm)}
                onChange={(selectedOption) =>
                  setSelectedFirm(selectedOption ? selectedOption.value : null)
                }
                options={firmOptions}
                placeholder="Search & select firm"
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
            <div className="flex items-center gap-4">
            <label className="block mb-1 whitespace-nowrap">Purchase Party:</label>
            <Select
              className="w-80"
              value={purchaseCustomerOptions.find(
                (opt) => opt.value === form.purchaseCustomerId
              )}
              onChange={(selectedOption) =>
                setForm((prev) => ({
                  ...prev,
                  purchaseCustomerId: selectedOption
                    ? selectedOption.value
                    : "",
                }))
              }
              options={purchaseCustomerOptions}
              isDisabled={rows.length > 0}
              placeholder="Search & select party"
              isClearable
            />
            </div>
                        <button
              onClick={() => navigate("/purchase-party")}
              type="button"
              className="bg-blue-600 text-white px-3 py-2 rounded hover:bg-blue-700"
            >
              New
            </button>
          </div>
        </div>

        <div className="mb-4 flex items-center gap-4">
          <label>GST Option :</label>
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

      {/* Table of Items */}
      <table className="w-full border-collapse border border-gray-300 mb-4">
        <thead>
          <tr className="bg-gray-100">
            <th className="border px-2 py-1 font-normal">Sr. No.</th>
            <th className="border px-2 py-1 font-normal">Product</th>
            <th className="border px-2 py-1 font-normal">Quantity</th>
            <th className="border px-2 py-1 font-normal">Price</th>
            <th className="border px-2 py-1 font-normal">Discount %</th>
            {isGstApplicable &&
              selectedPurchaseCustomer?.stateType === "in_state" && (
                <>
                  <th className="border px-2 py-1 font-normal">CGST %</th>
                  <th className="border px-2 py-1 font-normal">SGST %</th>
                </>
              )}
            {isGstApplicable &&
              selectedPurchaseCustomer?.stateType === "out_of_state" && (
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
                No items added yet.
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
                {isGstApplicable && row.cgst !== null && (
                  <>
                    <td className="border px-2 py-1 text-center">
                      {row.cgst}%
                    </td>
                    <td className="border px-2 py-1 text-center">
                      {row.sgst}%
                    </td>
                  </>
                )}
                {isGstApplicable && row.igst !== null && (
                  <td className="border px-2 py-1 text-center">{row.igst}%</td>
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

      {/* Summary */}
      <div className="text-right font-semibold text-sm p-2 bg-blue-50 text-green-600">
        Total Discount: ₹ {totalDiscountAmount.toFixed(2)}
      </div>

      {isGstApplicable && (
        <div className="text-right font-semibold text-sm p-2 bg-blue-50 text-green-600">
          Total GST: ₹ {totalGSTAmount.toFixed(2)}
        </div>
      )}

      <div className="text-right font-semibold text-lg p-2 bg-blue-50">
        Total Amount: ₹ {totalAmount.toFixed(2)}
      </div>

      <div className="text-right mt-5">
        <button
          onClick={handleSubmit}
          className="bg-blue-600 text-white px-16 py-2 rounded hover:bg-blue-700"
        >
          Submit Purchase
        </button>
      </div>
    </div>
  );
};

export default AddPurchase;
