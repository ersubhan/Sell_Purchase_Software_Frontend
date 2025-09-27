import React, { useEffect, useState } from "react";
import Select from "react-select";
import axios from "axios";

const AdvSettlementEntry = () => {
  const baseURL = import.meta.env.VITE_BASE_URL;
  const userId = localStorage.getItem("userId");

  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [settlementNumber, setSettlementNumber] = useState("");
  const [billType, setBillType] = useState(null);

  const [firmOptions, setFirmOptions] = useState([]);
  const [selectedFirm, setSelectedFirm] = useState(null);

  const [customerOptions, setCustomerOptions] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const [billOptions, setBillOptions] = useState([]);
  const [selectedBill, setSelectedBill] = useState(null);
  const [billData, setBillData] = useState(null);

  const [advanceAmount, setAdvanceAmount] = useState("");

// 1️⃣ Load firms on mount
useEffect(() => {
  axios
    .get(`${baseURL}/firm/all`, { params: { userId } })
    .then((res) => {
      const opts = res.data.map((f) => ({ label: f.firmName, value: f.id }));
      setFirmOptions(opts);
    })
    .catch((err) => console.error("Failed to fetch firms", err));
}, [baseURL, userId]);

// 2️⃣ Reset state and generate settlement number on billType change
useEffect(() => {
  setSelectedFirm(null);
  setCustomerOptions([]);
  setSelectedCustomer(null);
  setBillOptions([]);
  setSelectedBill(null);
  setBillData(null);
  setSettlementNumber("");

  if (!billType) return;

  const prefix = billType === "sale" ? "SAL" : "PUR";

  axios
    .get(`${baseURL}/advance-settlements/receipt-number`, {
      params: { type: billType, userId },
    })
    .then((res) => {
      const next = String(res.data.length + 1).padStart(3, "0");
      setSettlementNumber(`${prefix}-${next}`);
    })
    .catch(() => setSettlementNumber(`${prefix}-001`));
}, [billType, baseURL, userId]);


// 3️⃣ Fetch customers/suppliers by firm for selected billType
useEffect(() => {
  if (!selectedFirm || !billType) return;

  const endpoint =
    billType === "sale"
      ? `${baseURL}/customer/all`
      : `${baseURL}/purchase-party/all`;

  axios
    .get(endpoint, { params: { firmId: selectedFirm, userId } })
    .then((res) => {
      const opts = res.data.map((c) => ({
        label: c.name,
        value: c.id,
      }));
      setCustomerOptions(opts);
      setSelectedCustomer(null);
      setBillOptions([]);
      setSelectedBill(null);
      setBillData(null);
    })
    .catch((err) => {
      console.error("Failed to fetch customers/suppliers", err);
      setCustomerOptions([]);
    });
}, [selectedFirm, billType, baseURL, userId]);


// 4️⃣ Fetch bills for the selected customer/supplier
useEffect(() => {
  if (!selectedCustomer || !billType || !selectedFirm) return;

      const endpoint =
      billType === "sale"
        ? `${baseURL}/receipt/all`
        : `${baseURL}/purchase-receipt/all`;

  const params =
    billType === "sale"
      ? { userId, firmId: selectedFirm, customerId: selectedCustomer }
      : { userId, firmId: selectedFirm, supplierId: selectedCustomer };

  axios
    .get(endpoint, { params })
    .then((res) => {
      const opts = res.data.map((item) => ({
        label: item.receiptNumber || `Bill #${item.id}`,
        value: item.id,
        fullData: item,
      }));
      setBillOptions(opts);
      setSelectedBill(null);
      setBillData(null);
    })
    .catch((err) => {
      console.error("Failed to fetch bills", err);
      setBillOptions([]);
    });
}, [selectedCustomer, billType, selectedFirm, baseURL, userId]);

// 5️⃣ Set billData when a bill is selected
useEffect(() => {
  const sel = billOptions.find((opt) => opt.value === selectedBill);
  setBillData(sel?.fullData || null);
}, [selectedBill, billOptions]);


  // 6️⃣ Submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedFirm || !selectedCustomer || !selectedBill || !advanceAmount) {
      alert("Please fill all the required fields.");
      return;
    }

    if (!billData) {
      alert("Please select a bill.");
      return;
    }

    const dataToSubmit = {
      date,
      settlementNumber,
      billType,
      firmId: selectedFirm,
      receiptId: selectedBill,
      advanceAmount,
      userId,
      billDetails: {
        receiptNumber: billData.receiptNumber,
        firmName: billData.firm?.firmName || "",
        totalAmount: billData.totalAmount || 0,
        paidAmount: billData.paidAmount || 0,
        balanceAmount: billData.balanceAmount || 0,
        customerName: billData.customer?.name || billData.supplier?.name || "",
        paymentMode: billData.paymentMode || "N/A",
        bankName: billData.bankName || "",
        chequeNumber: billData.chequeNumber || "",
        chequeDate: billData.chequeDate || "",
        transactionId: billData.transactionId || "",
        onlinePaymentType: billData.onlinePaymentType || "",
      },
    };

    try {
      const response = await axios.post(
        `${baseURL}/advance-settlements/add`,
        dataToSubmit
      );
      alert("Settlement created successfully!");
      console.log("Submission success:", response.data);

      setDate(new Date().toISOString().slice(0, 10));
      setSettlementNumber("");
      setBillType(null);
      setFirmOptions([]);
      setSelectedFirm(null);
      setCustomerOptions([]);
      setSelectedCustomer(null);
      setBillOptions([]);
      setSelectedBill(null);
      setBillData(null);
      setAdvanceAmount("");
    } catch (error) {
      console.error("Submission failed:", error);
      alert("An error occurred while submitting the form.");
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded shadow-md space-y-6">
      {/* Row 1: Date & Settlement Number */}
      <div className="grid grid-cols-2 gap-6">
        <div className="flex items-center gap-4">
          <label className="w-40">Date:</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="border px-3 py-2 rounded w-full"
          />
        </div>
        <div className="flex items-center gap-4">
          <label className="w-40 whitespace-nowrap">Settlement Number:</label>
          <input
            type="text"
            value={settlementNumber}
            readOnly
            className="px-3 py-2 rounded-md w-full bg-blue-200"
          />
        </div>
      </div>

      {/* Row 2: Bill Type & Select Firm */}
      <div className="grid grid-cols-2 gap-6">
        <div className="flex items-center gap-4">
          <label className="w-40 whitespace-nowrap">Bill Type:</label>
          <select
            value={billType || ""}
            onChange={(e) => setBillType(e.target.value || null)}
            className="border px-3 py-2 rounded w-full"
          >
            <option value="">Select Bill Type</option>
            <option value="sale">Sale</option>
            <option value="purchase">Purchase</option>
          </select>
        </div>
        <div className="flex items-center gap-4">
          <label className="w-40 whitespace-nowrap">Select Firm:</label>
          <div className="w-full">
            <Select
              options={firmOptions}
              value={firmOptions.find((f) => f.value === selectedFirm) || null}
              onChange={(opt) => setSelectedFirm(opt?.value || null)}
              placeholder="Select firm"
              isClearable
              isDisabled={!billType}
            />
          </div>
        </div>
      </div>

      {/* Row 3: Select Customer/Supplier */}
      <div className="grid grid-cols-2 gap-6">
        <div className="flex items-center gap-4">
          <label className="w-40 whitespace-nowrap">
            {billType === "sale" ? "Select Customer:" : "Select Party:"}
          </label>
          <div className="w-full">
            <Select
              options={customerOptions}
              value={
                customerOptions.find((c) => c.value === selectedCustomer) ||
                null
              }
              onChange={(opt) => setSelectedCustomer(opt?.value || null)}
              placeholder="Select Customer/Party"
              isClearable
              isDisabled={!selectedFirm}
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <label className="w-40 whitespace-nowrap">Advance Amount:</label>
          <input
            type="text"
            value={advanceAmount}
            onChange={(e) => setAdvanceAmount(e.target.value)}
            className="px-3 py-2 rounded-md w-full border"
          />
        </div>
      </div>

      {/* Row 4: Select Bill */}
      <div className="flex items-center gap-4">
        <label className="w-40">Select Bill:</label>
        <div className="w-full">
          <Select
            options={billOptions}
            value={billOptions.find((b) => b.value === selectedBill) || null}
            onChange={(opt) => setSelectedBill(opt?.value || null)}
            placeholder="Select bill"
            isClearable
            isDisabled={!selectedCustomer}
          />
        </div>
      </div>

      {/* Bill Data Preview */}
      {billData && (
        <div className="border-t pt-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="flex items-center gap-4">
              <label className="w-40 whitespace-nowrap">Bill Amount :</label>
              <input
                type="number"
                value={billData.totalAmount || 0}
                readOnly
                className="border px-3 py-2 rounded w-full bg-gray-100"
              />
            </div>

            {/* <div className="flex items-center gap-4">
              <label className="w-40">Paid Amount :</label>
              <input
                type="number"
                value={billData.paidAmount || 0}
                readOnly
                className="border px-3 py-2 rounded w-full bg-gray-100"
              />
            </div> */}
            <div className="flex items-center gap-4">
              <label className="w-40 whitespace-nowrap">Balance Amount :</label>
              <input
                type="number"
                value={billData.balanceAmount || 0}
                readOnly
                className="border px-3 py-2 rounded w-full bg-gray-100"
              />
            </div>

            <div className="col-span-2 grid grid-cols-2 gap-6 mt-6">
              <div className="flex items-center gap-4">
                <label className="w-40 whitespace-nowrap">Payment Mode :</label>
                <input
                  type="text"
                  value={billData.paymentMode || "N/A"}
                  readOnly
                  className="border px-3 py-2 rounded w-full bg-gray-100"
                />
              </div>

              {billData.paymentMode === "cheque" && (
                <>
                  <div className="flex items-center gap-4">
                    <label className="w-40 whitespace-nowrap">Bank Name :</label>
                    <input
                      type="text"
                      value={billData.bankName || ""}
                      readOnly
                      className="border px-3 py-2 rounded w-full bg-gray-100"
                    />
                  </div>
                  <div className="flex items-center gap-4">
                    <label className="w-40 whitespace-nowrap">Cheque Number :</label>
                    <input
                      type="text"
                      value={billData.chequeNumber || ""}
                      readOnly
                      className="border px-3 py-2 rounded w-full bg-gray-100"
                    />
                  </div>
                  <div className="flex items-center gap-4">
                    <label className="w-40 whitespace-nowrap">Cheque Date :</label>
                    <input
                      type="date"
                      value={
                        billData.chequeDate
                          ? new Date(billData.chequeDate)
                              .toISOString()
                              .slice(0, 10)
                          : ""
                      }
                      readOnly
                      className="border px-3 py-2 rounded w-full bg-gray-100"
                    />
                  </div>
                </>
              )}

              {billData.paymentMode === "online" && (
                <>
                  <div className="flex items-center gap-4">
                    <label className="w-40 whitespace-nowrap">Transaction ID :</label>
                    <input
                      type="text"
                      value={billData.transactionId || ""}
                      readOnly
                      className="border px-3 py-2 rounded w-full bg-gray-100"
                    />
                  </div>
                  <div className="flex items-center gap-4">
                    <label className="w-40 whitespace-nowrap">Payment Type:</label>
                    <input
                      type="text"
                      value={billData.onlinePaymentType || ""}
                      readOnly
                      className="border px-3 py-2 rounded w-full bg-gray-100"
                    />
                  </div>
                </>
              )}

              {billData.paymentMode === "cash" && (
                <div className="flex items-center gap-4">
                  <label className="w-40 whitespace-nowrap">Paid in Cash :</label>
                  <input
                    type="text"
                    value="Cash Payment"
                    readOnly
                    className="border px-3 py-2 rounded w-full bg-green-300"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Submit */}
      <div className="text-center">
        <button
          onClick={handleSubmit}
          className="bg-blue-600 text-white px-32 py-2 rounded hover:bg-blue-700"
        >
          Submit
        </button>
      </div>
    </div>
  );
};

export default AdvSettlementEntry;
