import React, { useEffect, useState } from "react";
import {
  Calendar,
  FileText,
  Package,
  Calculator,
  Receipt,
  TrendingUp
} from "lucide-react";

const PurchaseDetailView = () => {
  const [purchase, setPurchase] = useState(null);
  const [items, setItems] = useState([]);
  const [productsMap, setProductsMap] = useState({});

  useEffect(() => {
    const storedData = localStorage.getItem("purchaseDetailData");
    if (storedData) {
      const { purchase, item, items, productsMap } = JSON.parse(storedData);

      setPurchase(purchase);
      if (items && Array.isArray(items)) {
        setItems(items);
      } else if (item) {
        setItems([item]);
      }

      setProductsMap(productsMap || {});
    }
  }, []);

  const formatDate = (str) =>
    new Date(str).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR"
    }).format(amount);

  const calculateGrandTotal = () =>
    items.reduce((sum, item) => sum + item.totalPrice, 0);

  if (!purchase || items.length === 0)
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-green-50 to-indigo-100">
        <div className="text-center p-8 bg-white rounded-xl shadow-lg">
          <Package className="mx-auto mb-4 text-gray-400" size={48} />
          <p className="text-gray-600 text-lg">No purchase data to display</p>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center mb-4">
            <Receipt className="text-green-600 mr-3" size={32} />
            <h1 className="text-3xl font-bold text-gray-800">Purchase Invoice Details</h1>
          </div>

          {/* Product Info */}
          <div className="bg-gradient-to-r from-green-500 to-teal-600 rounded-lg p-4 text-white mb-6">
            <div className="flex items-center mb-2">
              <Package className="mr-2" size={20} />
              <span className="text-sm opacity-90">Product(s)</span>
            </div>
            <h2 className="text-xl font-semibold">
              {items.length === 1
                ? productsMap[items[0].productId] || "Unknown Product"
                : `${items.length} Products`}
            </h2>
          </div>

          {/* Invoice Summary */}
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-gray-100 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <Calendar className="text-green-500 mr-2" size={20} />
                <span className="text-sm font-medium text-gray-600">Date</span>
              </div>
              <p className="text-lg font-semibold text-gray-800">
                {formatDate(purchase.date)}
              </p>
            </div>

            <div className="bg-gray-100 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <FileText className="text-teal-500 mr-2" size={20} />
                <span className="text-sm font-medium text-gray-600">Invoice Number</span>
              </div>
              <p className="text-lg font-semibold text-gray-800">{purchase.invoiceNumber}</p>
            </div>

            <div className="bg-gray-100 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <Calculator className="text-indigo-500 mr-2" size={20} />
                <span className="text-sm font-medium text-gray-600">GST Applicable</span>
              </div>
              <p className="text-lg font-semibold text-gray-800">
                <span
                  className={`px-3 py-1 rounded-full text-sm ${
                    purchase.gstApplicable
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {purchase.gstApplicable ? "Yes" : "No"}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Items Table */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-6 border-b">
            <div className="flex items-center">
              <TrendingUp className="text-green-600 mr-3" size={24} />
              <h3 className="text-xl font-semibold text-gray-800">Item Details</h3>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sr. No.</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Qty</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Discount</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">GST %</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">CGST</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">SGST</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">IGST</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {items.map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4 whitespace-nowrap text-center">{index + 1}</td>
                    <td className="px-4 py-4">
                      <div className="text-sm font-medium text-gray-900">
                        {productsMap[item.productId] || "Unknown Product"}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {item.quantity}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right text-sm text-gray-900 font-medium">
                      {formatCurrency(item.price)}
                    </td>
                    <td className="px-4 py-4 text-right text-sm text-red-600 font-medium">
                      -{formatCurrency(item.discount)}
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-green-100 text-green-800">
                        {item.gst}%
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right text-sm text-gray-900">
                      {item.cgst ? formatCurrency(item.cgst) : "-"}
                    </td>
                    <td className="px-4 py-4 text-right text-sm text-gray-900">
                      {item.sgst ? formatCurrency(item.sgst) : "-"}
                    </td>
                    <td className="px-4 py-4 text-right text-sm text-gray-900">
                      {item.igst ? formatCurrency(item.igst) : "-"}
                    </td>
                    <td className="px-4 py-4 text-right text-sm font-semibold text-gray-900">
                      {formatCurrency(item.totalPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Summary */}
          <div className="bg-gray-50 border-t">
            <div className="px-6 py-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600">Total Discount:</span>
                <span className="text-sm font-semibold text-red-600">-{formatCurrency(purchase.totalDiscount)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600">Total GST:</span>
                <span className="text-sm font-semibold text-green-600">{formatCurrency(purchase.totalGST)}</span>
              </div>
              <div className="border-t pt-3">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-gray-800">Grand Total:</span>
                  <span className="text-xl font-bold text-green-600">{formatCurrency(calculateGrandTotal())}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PurchaseDetailView;
