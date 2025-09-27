import React, { useState } from "react";
import axios from "axios";

const AddFirm = () => {
  const [formData, setFormData] = useState({
    firmName: "",
    contact: "",
    email: "",
    address: "",
    gstNumber: "",
    panNumber: "",
    deliveryChallanInitial: "",
    saleEntryInitialGST: "",
    saleEntryInitialNoGST: "",
    saleReceiptInitial: "",
    saleQuotationInitial: "",
    purchaseRefInitial: "",
    proformaInitialGST: "",
    proformaInitialNoGST: "",
    accountName: "",
    bankName: "",
    ifscCode: "",
    accountNumber: "",
    firmLogo: null,
    firmUsername: "",
    firmPassword: "",
  });

  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const baseURL = import.meta.env.VITE_BASE_URL;

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "firmLogo") {
      setFormData((prev) => ({
        ...prev,
        [name]: files[0],
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage("");

    const data = new FormData();

    for (const key in formData) {
      data.append(key, formData[key]);
    }

    // ✅ Append userId from localStorage (to associate if already logged in)
    const userId = localStorage.getItem("userId");
    if (userId) {
      data.append("userId", userId);
    }

    try {
      const response = await axios.post(`${baseURL}/firm/add`, data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setIsSuccess(true);
      alert("✅ Firm added successfully!");
      setMessage("✅ Firm added successfully!");

      // Reset form
      setFormData({
        firmName: "",
        contact: "",
        email: "",
        address: "",
        gstNumber: "",
        panNumber: "",
        deliveryChallanInitial: "",
        saleEntryInitialGST: "",
        saleEntryInitialNoGST: "",
        saleReceiptInitial: "",
        saleQuotationInitial: "",
        purchaseRefInitial: "",
        proformaInitialGST: "",
        proformaInitialNoGST: "",
        accountName: "",
        bankName: "",
        ifscCode: "",
        accountNumber: "",
        firmLogo: null,
        firmUsername: "",
        firmPassword: "",
      });
    } catch (error) {
      const errMsg = error.response?.data?.message || error.message;
      if (errMsg.includes("Username already exists")) {
        alert("❌ Username already taken. Please choose another one.");
      }
      setIsSuccess(false);
      setMessage("❌ Failed to add firm: " + errMsg);
    } finally {
      setIsSubmitting(false);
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

      <form onSubmit={handleSubmit} encType="multipart/form-data">
        <div className="grid grid-cols-2 gap-10">
          {/* Column 1 */}
          <div>
            <Input
              label="Firm Name"
              name="firmName"
              value={formData.firmName}
              onChange={handleChange}
              required
            />
            <Input
              label="Contact"
              name="contact"
              value={formData.contact}
              onChange={handleChange}
              required
              type="tel"
              pattern="[0-9]{10}"
            />
            <Input
              label="Email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              type="email"
            />
            <Textarea
              label="Address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              required
            />
            <Input
              label="GST Number"
              name="gstNumber"
              value={formData.gstNumber}
              onChange={handleChange}
            />
            <Input
              label="PAN Number"
              name="panNumber"
              value={formData.panNumber}
              onChange={handleChange}
            />
            <Input
              label="Delivery Challan Initial"
              name="deliveryChallanInitial"
              value={formData.deliveryChallanInitial}
              onChange={handleChange}
            />
            <Input
              label="Sale Entry Initial (GST)"
              name="saleEntryInitialGST"
              value={formData.saleEntryInitialGST}
              onChange={handleChange}
            />
            <FileInput
              label="Firm Logo (298x133)"
              name="firmLogo"
              onChange={handleChange}
            />
            <Input
              label="Firm Username"
              name="firmUsername"
              value={formData.firmUsername}
              onChange={handleChange}
              required
            />
            <Input
              label="Firm Password"
              name="firmPassword"
              value={formData.firmPassword}
              onChange={handleChange}
              required
              type="password"
            />
          </div>

          {/* Column 2 */}
          <div>
            <Input
              label="Sale Entry Initial (No GST)"
              name="saleEntryInitialNoGST"
              value={formData.saleEntryInitialNoGST}
              onChange={handleChange}
            />
            <Input
              label="Sale Receipt Initial"
              name="saleReceiptInitial"
              value={formData.saleReceiptInitial}
              onChange={handleChange}
            />
            <Input
              label="Sale Quotation Initial"
              name="saleQuotationInitial"
              value={formData.saleQuotationInitial}
              onChange={handleChange}
            />
            <Input
              label="Purchase Ref Initial"
              name="purchaseRefInitial"
              value={formData.purchaseRefInitial}
              onChange={handleChange}
            />
            <Input
              label="Proforma Initial (GST)"
              name="proformaInitialGST"
              value={formData.proformaInitialGST}
              onChange={handleChange}
            />
            <Input
              label="Proforma Initial (No GST)"
              name="proformaInitialNoGST"
              value={formData.proformaInitialNoGST}
              onChange={handleChange}
            />
            <Input
              label="Account Name"
              name="accountName"
              value={formData.accountName}
              onChange={handleChange}
            />
            <Input
              label="Bank Name"
              name="bankName"
              value={formData.bankName}
              onChange={handleChange}
            />
            <Input
              label="IFSC Code"
              name="ifscCode"
              value={formData.ifscCode}
              onChange={handleChange}
            />
            <Input
              label="Account Number"
              name="accountNumber"
              value={formData.accountNumber}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* submit button  */}
        <div className="flex justify-center">
          <button
            type="submit"
            className={`mt-6 px-32 py-2 rounded-md text-white transition ${
              isSubmitting ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
            }`}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Submitting..." : "Add Firm"}
          </button>
        </div>
      </form>
    </div>
  );
};

// Reusable Input Component
const Input = ({ label, ...props }) => (
  <div className="mb-6 flex items-center">
    <label className="w-1/3 pr-2">{label}:</label>
    <input className="w-2/3 border px-3 py-2 rounded" {...props} />
  </div>
);

// Reusable Textarea Component
const Textarea = ({ label, ...props }) => (
  <div className="mb-6 flex items-start">
    <label className="w-1/3 pr-2 mt-2">{label}:</label>
    <textarea
      className="w-2/3 border px-3 py-2 rounded resize-none"
      rows={3}
      {...props}
    ></textarea>
  </div>
);

// File Input
const FileInput = ({ label, name, onChange }) => (
  <div className="mb-6 flex items-center">
    <label className="w-1/3 pr-2">{label}:</label>
    <input
      type="file"
      name={name}
      accept="image/*"
      onChange={onChange}
      className="w-2/3 p-1"
    />
  </div>
);

export default AddFirm;
