import React, { useEffect, useState } from "react";

const PurchaseBillPreview = () => {
  const [purchaseData, setPurchaseData] = useState(null);

  useEffect(() => {
    const data = localStorage.getItem("purchaseInvoiceData"); // same key
    if (data) setPurchaseData(JSON.parse(data));
  }, []);

  if (!purchaseData)
    return (
      <p className="p-6 text-center text-gray-500">
        No purchase invoice data found.
      </p>
    );

  const items = purchaseData.PurchaseItems || [];

  const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString("en-IN");

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white shadow-md rounded-md font-sans text-gray-800">
      <h1 className="text-3xl font-bold text-center mb-2">PURCHASE INVOICE</h1>
      <p className="text-center text-sm mb-4 text-gray-600">{purchaseData.invoiceNumber}</p>

      <div className="flex justify-between mb-6 text-sm">
        {/* Supplier Details */}
        <div>
          <h2 className="font-semibold">Supplier:</h2>
          <p>{purchaseData.purchasePartyName || "Supplier Name"}</p>
          <p>GSTIN: {purchaseData.purchasePartyGSTIN || "N/A"}</p>
          <p>Address: {purchaseData.purchasePartyAddress || "Address"}</p>
        </div>

        {/* Firm Details */}
        <div className="text-right">
          <h2 className="font-semibold">Firm:</h2>
          <p>{purchaseData.firmName || "Firm Name"}</p>
          <p>GSTIN: {purchaseData.firmGSTIN || "N/A"}</p>
          <p>Address: {purchaseData.firmAddress || "Address"}</p>
        </div>
      </div>

      {/* Invoice Date */}
      <div className="text-sm mb-4 flex justify-between">
        <p>
          <span className="font-semibold">Invoice No:</span>{" "}
          {purchaseData.invoiceNumber}
        </p>
        <p>
          <span className="font-semibold">Date:</span>{" "}
          {formatDate(purchaseData.date)}
        </p>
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
          {items.map((item, idx) => {
            const basePrice = item.price * item.quantity;
            const gstAmount = item.totalPrice - basePrice;
            return (
              <tr key={item.id} className="odd:bg-white even:bg-gray-50">
                <td className="border px-2 py-1 text-center">{idx + 1}</td>
                <td className="border px-2 py-1">
                  {item.productName || `Product #${item.productId}`}
                </td>
                <td className="border px-2 py-1 text-right">{item.quantity}</td>
                <td className="border px-2 py-1 text-right">
                  {item.price.toFixed(2)}
                </td>
                <td className="border px-2 py-1 text-right">
                  {item.cgst !== null ? item.cgst : "-"}
                </td>
                <td className="border px-2 py-1 text-right">
                  {item.sgst !== null ? item.sgst : "-"}
                </td>
                <td className="border px-2 py-1 text-right">
                  {item.igst !== null ? item.igst : "-"}
                </td>
                <td className="border px-2 py-1 text-right">
                  {gstAmount.toFixed(2)}
                </td>
                <td className="border px-2 py-1 text-right">
                  {item.totalPrice.toFixed(2)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Totals (Optional, if your purchaseData has these fields) */}
      <div className="text-right text-sm border-t pt-4">
        {purchaseData.totalGST !== undefined && (
          <p>
            <span className="font-semibold">Total GST:</span> ₹
            {purchaseData.totalGST.toFixed(2)}
          </p>
        )}
        {purchaseData.totalDiscount !== undefined && (
          <p>
            <span className="font-semibold">Discount:</span> ₹
            {purchaseData.totalDiscount.toFixed(2)}
          </p>
        )}
        {purchaseData.totalAmount !== undefined && (
          <p className="text-lg font-bold">
            Grand Total: ₹{purchaseData.totalAmount.toFixed(2)}
          </p>
        )}
      </div>
    </div>
  );
};

export default PurchaseBillPreview;
