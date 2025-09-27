import React, { useEffect, useState } from "react";
import Select from "react-select";
import axios from "axios";

const SellEntryReceipt = () => {
  const baseURL = import.meta.env.VITE_BASE_URL;
  const userId = localStorage.getItem("userId");

  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [receiptNumber, setReceiptNumber] = useState("");
  const [billNumber, setBillNumber] = useState(null);
  const [selectedFirm, setSelectedFirm] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [totalAmount, setTotalAmount] = useState(0);
  const [paidAmount, setPaidAmount] = useState(0);
  const [netBalance, setNetBalance] = useState(0);
  const [narration, setNarration] = useState("");
  const [paymentMode, setPaymentMode] = useState("");
  const [payingAmount, setPayingAmount] = useState(0);
  const [balanceAmount, setBalanceAmount] = useState(0);
  const [transactionId, setTransactionId] = useState("");

  const [bankName, setBankName] = useState("");
  const [chequeNumber, setChequeNumber] = useState("");
  const [chequeDate, setChequeDate] = useState("");
  const [onlinePaymentType, setOnlinePaymentType] = useState("");

  const [firmOptions, setFirmOptions] = useState([]);
  const [billOptions, setBillOptions] = useState([]);
  const [customerOptions, setCustomerOptions] = useState([]);
  const [allBills, setAllBills] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const onlinePaymentOptions = [
    { value: "card", label: "Card Pay" },
    { value: "gpay", label: "Google Pay" },
    { value: "phonepe", label: "PhonePe" },
    { value: "paytm", label: "Paytm" },
  ];

  useEffect(() => {
    const fetchFirms = async () => {
      try {
        const res = await axios.get(`${baseURL}/firm/all`, {
          params: { userId },
        });
        const formatted = res.data.map((firm) => ({
          value: firm.id,
          label: `${firm.firmName}`,
        }));
        setFirmOptions(formatted);
      } catch (err) {
        console.error("Error fetching firms:", err);
      }
    };

    const fetchBills = async () => {
      try {
        const res = await axios.get(`${baseURL}/sell/get-bill`, {
          params: { userId },
        });
        setAllBills(res.data);
        const formatted = res.data.map((bill) => ({
          value: bill.id,
          label: `${bill.invoiceNumber}`,
        }));
        setBillOptions(formatted);
      } catch (err) {
        console.error("Error fetching bill numbers:", err);
      }
    };

    const fetchCustomers = async () => {
      try {
        const res = await axios.get(`${baseURL}/customer/all`, {
          params: { userId },
        });
        const formatted = res.data.map((cust) => ({
          value: cust.id,
          label: `${cust.name}`,
        }));
        setCustomerOptions(formatted);
      } catch (err) {
        console.error("Error fetching customers:", err);
      }
    };

    fetchFirms();
    fetchBills();
    fetchCustomers();
  }, [baseURL, userId]);

  // When billNumber changes, set totalAmount from selected bill
  useEffect(() => {
    if (billNumber) {
      const bill = allBills.find((b) => b.id === billNumber);
      if (bill) {
        setTotalAmount(bill.totalAmount || 0);
      } else {
        setTotalAmount(0);
      }
      setPaidAmount(0); // reset paidAmount when bill changes
    } else {
      setTotalAmount(0);
      setPaidAmount(0);
    }
  }, [billNumber, allBills]); // <<< UPDATED

  // Calculate netBalance automatically
  useEffect(() => {
    const balance = Number(totalAmount) - Number(paidAmount);
    setNetBalance(balance >= 0 ? balance : 0);
  }, [totalAmount, paidAmount]);

  // Fetch receipt number based on selected firm
  const fetchLatestReceiptNumber = async (firmId, firmName) => {
    if (!firmId || !firmName) {
      setReceiptNumber("");
      return;
    }

    try {
      const res = await axios.get(`${baseURL}/receipt/latest-receipt-number`, {
        params: { firmId },
      });

      let lastNumber = res.data.lastNumber || 0;
      lastNumber++; // increment to get next receipt number

      const firmCode = firmName
        .trim()
        .toUpperCase()
        .replace(/\s+/g, "")
        .slice(0, 4);

      const paddedNumber = lastNumber.toString().padStart(3, "0");

      setReceiptNumber(`${firmCode}-REC-${paddedNumber}`);
    } catch (error) {
      console.error("Failed to fetch latest receipt number:", error);

      // fallback to timestamp code on error
      const firmCode = firmName
        .trim()
        .toUpperCase()
        .replace(/\s+/g, "")
        .slice(0, 4);

      const timestampCode = Date.now().toString().slice(-3);
      setReceiptNumber(`${firmCode}-REC-${timestampCode}`);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const userId = localStorage.getItem("userId");

    if (!userId) {
      setMessage("❌ User not logged in.");
      return;
    }

    const formData = {
      date,
      receiptNumber,
      billNumber,
      firmId: selectedFirm,
      customerId: selectedCustomer,
      totalAmount,
      paidAmount,
      netBalance,
      narration,
      paymentMode,
      payingAmount,
      balanceAmount,
      transactionId,
      userId: Number(userId),
      ...(paymentMode === "cheque" && {
        bankName,
        chequeNumber,
        chequeDate: chequeDate || null,
      }),
      ...(paymentMode === "online" && {
        onlinePaymentType,
      }),
    };

    try {
      setLoading(true);

      const response = await axios.post(`${baseURL}/receipt/add`, formData);

      if (response.status === 201) {
        setMessage("✅ Receipt submitted successfully.");
        alert("✅ Receipt Submitted Successfully!");

        // Reset all form fields
        setDate(new Date().toISOString().slice(0, 10)); // reset to today
        setReceiptNumber("");
        setBillNumber(null);
        setSelectedFirm(null);
        setSelectedCustomer(null);
        setTotalAmount("");
        setPaidAmount("");
        setNetBalance("");
        setNarration("");
        setPaymentMode("");
        setPayingAmount("");
        setBalanceAmount("");
        setTransactionId("");
        setBankName("");
        setChequeNumber("");
        setChequeDate("");
        setOnlinePaymentType("");
      } else {
        setMessage("❌ Failed to submit receipt. Please try again.");
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "❌ Error submitting receipt.";
      setMessage(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6 pr-10 pl-10 bg-white rounded shadow-md">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-4">
        {/* Date */}
        <div className="flex items-center gap-4">
          <label className="w-36">Date:</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="border px-2 py-1 rounded flex-1"
          />
        </div>

        {/* Receipt Number */}
        <div className="flex items-center gap-4">
          <label className="w-36">Receipt Number:</label>
          <input
            type="text"
            value={receiptNumber}
            onChange={(e) => setReceiptNumber(e.target.value)}
            className="px-2 py-1 rounded flex-1 bg-blue-50 text-red-700 font-semibold"
            readOnly
          />
        </div>

        {/* Firm Name */}
        <div className="flex items-center gap-4">
          <label className="w-36">Firm Name:</label>
          <div className="flex-1">
            <Select
              options={firmOptions}
              value={firmOptions.find((f) => f.value === selectedFirm)}
              onChange={(opt) => {
                const firmId = opt?.value || null;
                const firmName = opt?.label?.split("(")[0].trim();
                setSelectedFirm(firmId);
                if (firmId && firmName)
                  fetchLatestReceiptNumber(firmId, firmName);
                else setReceiptNumber("");
              }}
              placeholder="Select firm"
              isClearable
            />
          </div>
        </div>

        {/* Bill Number */}
        <div className="flex items-center gap-4">
          <label className="w-36">Sale Bill :</label>
          <div className="flex-1">
            <Select
              options={billOptions}
              value={billOptions.find((b) => b.value === billNumber)}
              onChange={(opt) => setBillNumber(opt?.value || null)}
              placeholder="Select bill"
              isClearable
            />
          </div>
        </div>

        {/* Customer Name */}
        <div className="flex items-center gap-4">
          <label className="w-36">Customer Name :</label>
          <div className="flex-1">
            <Select
              options={customerOptions}
              value={customerOptions.find((c) => c.value === selectedCustomer)}
              onChange={(opt) => setSelectedCustomer(opt?.value || null)}
              placeholder="Select customer"
              isClearable
            />
          </div>
        </div>

        {/* Total Amount */}
        <div className="flex items-center gap-4">
          <label className="w-36">Total Amount :</label>
          <input
            type="number"
            value={totalAmount}
            readOnly
            className="border px-2 py-1 rounded flex-1 bg-gray-100 text-gray-700"
          />
        </div>

        {/* Paid Amount */}
        <div className="flex items-center gap-4">
          <label className="w-36">Paid Amount :</label>
          <input
            type="number"
            value={paidAmount}
            onChange={(e) => setPaidAmount(Number(e.target.value))}
            className="border px-2 py-1 rounded flex-1"
          />
        </div>

        {/* Net Balance */}
        <div className="flex items-center gap-4">
          <label className="w-36">Net Balance :</label>
          <input
            type="number"
            value={netBalance}
            readOnly
            className="border px-2 py-1 rounded flex-1 bg-gray-100 text-gray-700"
          />
        </div>

        {/* Narration */}
        <div className="col-span-1 sm:col-span-2 flex items-start gap-4">
          <label className="w-36 pt-2">Narration :</label>
          <textarea
            value={narration}
            onChange={(e) => setNarration(e.target.value)}
            className="border px-2 py-1 rounded flex-1"
            rows={2}
          />
        </div>
      </div>

      {/* Payment Mode */}
      <div className="flex items-center gap-4 mb-10">
        <label className="w-36">Payment Mode :</label>
        <select
          value={paymentMode}
          onChange={(e) => {
            setPaymentMode(e.target.value);
            setBankName("");
            setChequeNumber("");
            setChequeDate("");
            setOnlinePaymentType("");
          }}
          className="border px-2 py-1 rounded flex-1"
        >
          <option value="">Select Payment Mode</option>
          <option value="cash">Cash</option>
          <option value="online">Online</option>
          <option value="cheque">Cheque</option>
        </select>
      </div>

      {/* Cheque Details */}
      {paymentMode === "cheque" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-4 border-b pb-6">
          <div className="flex items-center gap-4">
            <label className="w-36">Cheque Date :</label>
            <input
              type="date"
              value={chequeDate}
              onChange={(e) => setChequeDate(e.target.value)}
              className="border px-2 py-1 rounded flex-1"
            />
          </div>
          <div className="flex items-center gap-4">
            <label className="w-36">Bank Name :</label>
            <input
              type="text"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              className="border px-2 py-1 rounded flex-1"
            />
          </div>
          <div className="flex items-center gap-4">
            <label className="w-36">Cheque Number :</label>
            <input
              type="text"
              value={chequeNumber}
              onChange={(e) => setChequeNumber(e.target.value)}
              className="border px-2 py-1 rounded flex-1"
            />
          </div>
        </div>
      )}

      {/* Online Payment */}
      {paymentMode === "online" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 mb-4 border-b pb-6">
          <div className="flex items-center gap-4">
            <label className="w-26">Payment Type :</label>
            <div className="flex-1">
              <Select
                options={onlinePaymentOptions}
                value={onlinePaymentOptions.find(
                  (p) => p.value === onlinePaymentType
                )}
                onChange={(opt) => setOnlinePaymentType(opt?.value || "")}
                placeholder="payment type"
                isClearable
              />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <label className="w-26">Transaction ID :</label>
            <input
              type="text"
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
              className="border px-2 py-1 rounded flex-1"
            />
          </div>
        </div>
      )}

      {/* Paying Amount & Balance Amount - Always Visible */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 mt-10">
        <div className="flex items-center gap-4">
          <label className="w-36">Paying Amount :</label>
          <input
            type="number"
            value={payingAmount}
            onChange={(e) => setPayingAmount(Number(e.target.value))}
            className="border px-2 py-1 rounded flex-1"
          />
        </div>
        <div className="flex items-center gap-4">
          <label className="w-36">Balance Amount :</label>
          <input
            type="number"
            value={balanceAmount}
            onChange={(e) => setBalanceAmount(Number(e.target.value))}
            className="border px-2 py-1 rounded flex-1"
          />
        </div>
      </div>

      {/* Submit Button */}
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

export default SellEntryReceipt;
