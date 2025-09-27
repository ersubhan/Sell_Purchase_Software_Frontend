import React, { useEffect, useState } from "react";
import {
  Calendar,
  FileText,
  Package,
  Calculator,
  Receipt,
  TrendingUp,
} from "lucide-react";

const SellDetailView = () => {
  const [sell, setSell] = useState(null);
  const [items, setItems] = useState([]);
  const [productsMap, setProductsMap] = useState({});
  const [reportType, setReportType] = useState("product");
  const [fullProductsMap, setFullProductsMap] = useState({});

  useEffect(() => {
    const storedData = localStorage.getItem("sellDetailData");
    if (storedData) {
      const { sell, item, items, productsMap, fullProductsMap, reportType } =
        JSON.parse(storedData);

      setSell(sell);
      setReportType(reportType || "product");

      if (items && Array.isArray(items)) {
        setItems(items);
      } else if (item) {
        setItems([item]);
      }

      setProductsMap(productsMap || {}); // ✅ for product name lookup
      setFullProductsMap(fullProductsMap || {}); // ✅ for HSN & product code
    }
  }, []);

  const formatDate = (str) =>
    new Date(str).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);

  const calculateGrandTotal = () =>
    items.reduce((sum, item) => sum + item.totalPrice, 0);

  if (!sell || items.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center p-8 bg-white rounded-xl shadow-lg">
          <Package className="mx-auto mb-4 text-gray-400" size={48} />
          <p className="text-gray-600 text-lg">No data to display</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center mb-4">
            <Receipt className="text-blue-600 mr-3" size={32} />
            <h1 className="text-3xl font-bold text-gray-800">
              Invoice Details
            </h1>
          </div>

          {/* Product Info */}
          {(reportType === "product" || items.length > 1) && (
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-4 text-white mb-6">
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
          )}

          {/* Invoice Summary */}
          <div className={`grid gap-6 ${reportType === "product" ? "md:grid-cols-5" : "md:grid-cols-3"}`}>
            <div className="bg-gray-100 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <Calendar className="text-blue-500 mr-2" size={20} />
                <span className="text-sm font-medium text-gray-600">Date</span>
              </div>
              <p className="text-lg font-semibold text-gray-800">
                {formatDate(sell.date)}
              </p>
            </div>
            {/* products view  */}
            {reportType === "product" && (
              <>
                <div className="bg-gray-100 rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <FileText className="text-green-500 mr-2" size={20} />
                    <span className="text-sm font-medium text-gray-600">
                      HSN Code
                    </span>
                  </div>
                  <p className="text-lg font-semibold text-gray-800">
                    {fullProductsMap[items[0]?.productId]?.hsnCode || "N/A"}
                  </p>
                </div>

                <div className="bg-gray-100 rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <FileText className="text-green-500 mr-2" size={20} />
                    <span className="text-sm font-medium text-gray-600">
                      Product Code
                    </span>
                  </div>
                  <p className="text-lg font-semibold text-gray-800">
                    {fullProductsMap[items[0]?.productId]?.productCode || "N/A"}
                  </p>
                </div>
              </>
            )}

            <div className="bg-gray-100 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <FileText className="text-green-500 mr-2" size={20} />
                <span className="text-sm font-medium text-gray-600">
                  Invoice Number
                </span>
              </div>
              <p className="text-lg font-semibold text-gray-800">
                {sell.invoiceNumber}
              </p>
            </div>

            <div className="bg-gray-100 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <Calculator className="text-purple-500 mr-2" size={20} />
                <span className="text-sm font-medium text-gray-600">
                  GST Applicable
                </span>
              </div>
              <p className="text-lg font-semibold text-gray-800">
                <span
                  className={`px-3 py-1 rounded-full text-sm ${
                    sell.gstApplicable
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {sell.gstApplicable ? "Yes" : "No"}
                </span>
              </p>
            </div>
          </div>
        </div>

        {["product", "bill"].includes(reportType) ? (
          // ✅ Show detailed item table for both product and bill views
          <div className="bg-white rounded-xl shadow-lg overflow-hidden mt-6">
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-6 border-b">
              <div className="flex items-center">
                <TrendingUp className="text-blue-600 mr-3" size={24} />
                <h3 className="text-xl font-semibold text-gray-800">
                  {reportType === "product"
                    ? "Product Details"
                    : "Bill Item Details"}
                </h3>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Sr. No.
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Product
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Qty
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Price ₹
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Discount ₹
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      GST %
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      CGST
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      SGST
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      IGST
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total ₹
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {items.map((item, index) => (
                    <tr
                      key={item.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-4 py-4 whitespace-nowrap text-center">
                        <div className="w-8 h-8 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center text-sm font-medium">
                          {index + 1}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          {productsMap[item.productId] || "Unknown Product"}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-center">{item.quantity}</td>
                      <td className="px-4 py-4 text-right">₹{item.price}</td>
                      <td className="px-4 py-4 text-right text-red-600">
                        -₹{item.discount}
                      </td>
                      <td className="px-4 py-4 text-center">{item.gst}%</td>
                      <td className="px-4 py-4 text-center">
                        {item.cgst ?? "-"}
                      </td>
                      <td className="px-4 py-4 text-center">
                        {item.sgst ?? "-"}
                      </td>
                      <td className="px-4 py-4 text-center">
                        {item.igst ?? "-"}
                      </td>
                      <td className="px-4 py-4 text-right font-semibold">
                        ₹{item.totalPrice}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-100">
                  <tr>
                    <td
                      colSpan="9"
                      className="text-right px-4 py-3 font-semibold"
                    >
                      Grand Total:
                    </td>
                    <td className="text-right px-4 py-3 font-bold text-indigo-700 text-lg">
                      {formatCurrency(calculateGrandTotal())}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        ) : (
          // 🟡 In future: add non-gst / gst-only views if needed
          <></>
        )}
      </div>
    </div>
  );
};

export default SellDetailView;
