import React from "react";
import {
  Calendar,
  FileCheck,
  Package,
  Receipt,
  PackageSearch,
  Truck,
  Building,
  User,
} from "lucide-react";

const ChallanBillPreview = () => {
  const challan = JSON.parse(localStorage.getItem("challanDataView"));

  if (!challan) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center p-8 bg-white rounded-xl shadow-lg">
          <Package className="mx-auto mb-4 text-gray-400" size={48} />
          <p className="text-gray-600 text-lg">No Challan Data Found</p>
        </div>
      </div>
    );
  }

  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center mb-4">
            <Receipt className="text-blue-600 mr-3" size={32} />
            <h1 className="text-3xl font-bold text-gray-800">
              Delivery Challan
            </h1>
          </div>

          <div className="grid gap-6 md:grid-cols-4">
            <div className="bg-gray-100 rounded-lg p-4">
              <div className="flex items-center mb-3">
                <FileCheck className="text-green-500 mr-2" size={20} />
                <span className="text-sm font-medium text-gray-600">
                  Challan No.
                </span>
              </div>
              <p className="text-lg font-semibold text-center text-gray-800">
                {challan.billNumber}
              </p>
            </div>

            <div className="bg-gray-100 rounded-lg p-4">
              <div className="flex items-center mb-3">
                <Calendar className="text-blue-500 mr-2" size={20} />
                <span className="text-sm font-medium text-gray-600">Date</span>
              </div>
              <p className="text-lg font-semibold text-center text-gray-800">
                {formatDate(challan.date)}
              </p>
            </div>

            <div className="bg-gray-100 rounded-lg p-4">
              <div className="flex items-center mb-3">
                <Building className="text-indigo-500 mr-2" size={20} />
                <span className="text-sm font-medium text-gray-600">
                  Firm Name
                </span>
              </div>
              <p className="text-lg font-semibold text-center text-gray-800">
                {challan.Firm?.firmName}
              </p>
            </div>

            <div className="bg-gray-100 rounded-lg p-4">
              <div className="flex items-center mb-3">
                <User className="text-indigo-500 mr-2" size={20} />
                <span className="text-sm font-medium text-gray-600">
                  Party Name
                </span>
              </div>
              <p className="text-lg font-semibold text-center text-gray-800">
                {challan.Customer?.name}
              </p>
            </div>
          </div>
        </div>

        {/* Challan Items Table */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden mt-6">
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-6 border-b">
            <div className="flex items-center">
              <PackageSearch className="text-gray-800 mr-3" size={28} />
              <h3 className="text-xl font-semibold text-gray-800">
                Item Details
              </h3>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    Sr. No.
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    Product Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    Product Code
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    HSN Code
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    UOM
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    Qty
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    GST
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    Discount
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    Price ₹
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    Subtotal ₹
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {challan.DeliveryChallanItems?.map((item, idx) => (
                  <tr
                    key={item.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-4 py-4 text-center whitespace-nowrap text-sm">{idx + 1}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm">{item.Product?.productName}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm">{item.productCode}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm">{item.hsnCode}</td>
                    <td className="px-4 py-4 text-center whitespace-nowrap text-sm">{item.uom}</td>
                    <td className="px-4 py-4 text-center whitespace-nowrap text-sm">{item.quantity}</td>
                    <td className="px-4 py-4 text-center whitespace-nowrap text-sm">{item.gst}</td>
                    <td className="px-4 py-4 text-center whitespace-nowrap text-sm">{item.discount}</td>
                    <td className="px-4 py-4 text-right whitespace-nowrap text-sm">₹{item.price}</td>
                    <td className="px-4 py-4 text-right font-semibold whitespace-nowrap text-sm">
                      ₹{item.subtotal}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer Summary */}
        <div className="bg-white rounded-xl shadow-lg mt-6 p-6 text-sm space-y-2 text-right">
          <div className="flex justify-end items-center gap-4">
            <Truck className="text-gray-800" size={24} />
            <p>
              <strong>Transportation Charges :</strong> ₹
              {challan.transportationCharges}
            </p>
          </div>
          <p>
            <strong>GST Applicable:</strong>{" "}
            <span
              className={`px-3 py-1 rounded-full text-sm ${
                challan.isGstApplicable
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {challan.isGstApplicable ? "Yes" : "No"}
            </span>
          </p>
          <p className="text-lg font-bold text-indigo-700 border-t pt-2">
            <strong>Grand Total:</strong> ₹{challan.grandTotal}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ChallanBillPreview;
