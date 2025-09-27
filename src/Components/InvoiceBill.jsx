import React, { useEffect, useState } from "react";

const InvoiceBill = () => {
  const [invoice, setInvoice] = useState(null);

  useEffect(() => {
    // Read invoice data from localStorage
    const data = localStorage.getItem("invoiceData");
    if (data) {
      setInvoice(JSON.parse(data));
    }
  }, []);

  if (!invoice) return <p className="p-6 text-center">No invoice data found.</p>;

  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString("en-IN");

  return (
<div className="max-w-3xl mx-auto p-6 bg-white shadow-md rounded-md font-sans text-gray-800">
  <h1 className="text-3xl font-bold text-center mb-2">TAX INVOICE</h1>
  <p className="text-center text-sm mb-4 text-gray-600">{invoice.invoiceNumber}</p>

  <div className="flex justify-between mb-6 text-sm">
    {/* Firm Details */}
    <div>
      <h2 className="font-semibold">From:</h2>
      <p>{invoice.firmName || "ABC Traders"}</p>
      <p>GSTIN: {invoice.firmGSTIN || "22ABCDE1234F1Z5"}</p>
      <p>Address: {invoice.firmAddress || "123 Market Road, City, State"}</p>
    </div>

    {/* Customer Details */}
    <div className="text-right">
      <h2 className="font-semibold">To:</h2>
      <p>{invoice.customerName || "Customer Name"}</p>
      <p>GSTIN: {invoice.customerGSTIN || "N/A"}</p>
      <p>Address: {invoice.customerAddress || "Customer Address"}</p>
    </div>
  </div>

  {/* Invoice Date */}
  <div className="text-sm mb-4 flex justify-between">
    <p><span className="font-semibold">Invoice No:</span> {invoice.invoiceNumber}</p>
    <p><span className="font-semibold">Date:</span> {formatDate(invoice.date)}</p>
  </div>

  {/* Items Table */}
<table className="w-full border-collapse border border-gray-300 text-sm mb-6">
  <thead>
    <tr className="bg-gray-100">
      <th className="border px-2 py-1">Sr. No.</th>
      <th className="border px-2 py-1 text-left">Product</th>
      <th className="border px-2 py-1 text-right">Qty</th>
      <th className="border px-2 py-1 text-right">Price (₹)</th>
      <th className="border px-2 py-1 text-right">CGST (%)</th>
      <th className="border px-2 py-1 text-right">SGST (%)</th>
      <th className="border px-2 py-1 text-right">IGST (%)</th>
      <th className="border px-2 py-1 text-right">GST Amt (₹)</th>
      <th className="border px-2 py-1 text-right">Total (₹)</th>
    </tr>
  </thead>
  <tbody>
    {invoice.SellItems.map((item, idx) => {
      const basePrice = item.price * item.quantity;
      const gstAmount = item.totalPrice - basePrice;

      return (
        <tr key={item.id} className="odd:bg-white even:bg-gray-50">
          <td className="border px-2 py-1 text-center">{idx + 1}</td>
          <td className="border px-2 py-1">{item.productName || `Product #${item.productId}`}</td>
          <td className="border px-2 py-1 text-right">{item.quantity}</td>
          <td className="border px-2 py-1 text-right">{item.price.toFixed(2)}</td>
          <td className="border px-2 py-1 text-right">{item.cgst !== null ? item.cgst : "-"}</td>
          <td className="border px-2 py-1 text-right">{item.sgst !== null ? item.sgst : "-"}</td>
          <td className="border px-2 py-1 text-right">{item.igst !== null ? item.igst : "-"}</td>
          <td className="border px-2 py-1 text-right">{gstAmount.toFixed(2)}</td>
          <td className="border px-2 py-1 text-right">{item.totalPrice.toFixed(2)}</td>
        </tr>
      );
    })}

    {/* GST Total */}
    <tr className="font-semibold bg-gray-100">
      <td colSpan="7" className="text-right px-2 py-1">Total GST</td>
      <td className="border px-2 py-1 text-right" colSpan="1">
        {invoice.totalGST.toFixed(2)} ₹
      </td>
      <td className="border px-2 py-1"></td>
    </tr>

    {/* Grand Total */}
    <tr className="font-semibold bg-gray-200">
      <td colSpan="8" className="text-right px-2 py-1">Grand Total</td>
      <td className="border px-2 py-1 text-right">
        {invoice.totalAmount.toFixed(2)} ₹
      </td>
    </tr>
  </tbody>
</table>



  {/* GST Breakdown */}
  {invoice.gstApplicable && (
    <div className="text-sm mb-4">
      <h3 className="font-semibold mb-2">GST Details:</h3>
      <ul className="list-disc list-inside">
        {invoice.SellItems.map((item, i) => (
          <li key={i}>
            {item.productName || `Product #${item.productId}`}: 
            {item.igst != null 
              ? ` IGST @ ${item.igst}%`
              : ` CGST @ ${item.cgst}% + SGST @ ${item.sgst}%`}
          </li>
        ))}
      </ul>
    </div>
  )}

  {/* Totals */}
  <div className="text-right text-sm border-t pt-4">
    <p><span className="font-semibold">Total GST:</span> ₹{invoice.totalGST.toFixed(2)}</p>
    <p><span className="font-semibold">Discount:</span> ₹{invoice.totalDiscount.toFixed(2)}</p>
    <p className="text-lg font-bold">Grand Total: ₹{invoice.totalAmount.toFixed(2)}</p>
  </div>
</div>
  );
};

export default InvoiceBill;
