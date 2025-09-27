import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiEye } from "react-icons/fi";
import { FaFileExcel } from "react-icons/fa";
import Pagination from "./Pagination";
import Select from "react-select";
import * as XLSX from "xlsx";

const SellReport = () => {
  // State variables
  const [sells, setSells] = useState([]);
  const [productsMap, setProductsMap] = useState({});
  const [customersMap, setCustomersMap] = useState({});
  const [firmsMap, setFirmsMap] = useState({});
  const [firms, setFirms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedFirm, setSelectedFirm] = useState(null);
  const [reportType, setReportType] = useState("product");
  const [fullProductsMap, setFullProductsMap] = useState({});

  const baseURL = import.meta.env.VITE_BASE_URL;
  const userId = localStorage.getItem("userId");

  // Fetch all data on mount
  useEffect(() => {
    if (!userId) {
      setError("User not logged in.");
      setLoading(false);
      return;
    }
    fetchAll();
  }, [userId]);

  // Fetch sells, products, customers, firms in parallel
  const fetchAll = async () => {
    setLoading(true);
    try {
      const [ssRes, pRes, cRes, fRes] = await Promise.all([
        axios.get(`${baseURL}/sell/get-bill`, { params: { userId } }),
        axios.get(`${baseURL}/product/all`, { params: { userId } }),
        axios.get(`${baseURL}/customer/all`, { params: { userId } }),
        axios.get(`${baseURL}/firm/all`, { params: { userId } }),
      ]);

      setSells(ssRes.data.sort((a, b) => a.id - b.id));

      // const prodMap = {};
      // pRes.data.forEach((p) => (prodMap[p.id] = p.productName));
      // setProductsMap(prodMap);
      const prodMap = {};
      const fullMap = {};

      pRes.data.forEach((p) => {
        prodMap[p.id] = p.productName; // ✅ product name only
        fullMap[p.id] = p; // ✅ full product object
      });

      setProductsMap(prodMap);
      setFullProductsMap(fullMap); // ✅ set full product map

      const custMap = {};
      cRes.data.forEach((c) => (custMap[c.id] = c.name));
      setCustomersMap(custMap);

      const firmMap = {};
      fRes.data.forEach((f) => (firmMap[f.id] = f.firmName));
      setFirmsMap(firmMap);

      setFirms(fRes.data);
    } catch (err) {
      console.error(err);
      setError("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  // Dropdown options for firms
  const firmOptions = firms.map((f) => ({ value: f.id, label: f.firmName }));

  // Filtering sells based on date range, selected firm, GST and search term
  const filteredSells = sells.filter((s) => {
    if (!fromDate || !toDate || !selectedFirm) return false;
    const d = new Date(s.date);
    const fromOK = d >= new Date(fromDate);
    const toOK = d <= new Date(toDate);
    const firmOK = s.firmId === selectedFirm;

    const term = searchTerm.toLowerCase();
    const match = [customersMap[s.customerId], s.invoiceNumber].some((field) =>
      field?.toLowerCase().includes(term)
    );

    return fromOK && toOK && firmOK && match;
  });

  // Create rows for table based on report type
  const tableRows =
    reportType === "product"
      ? filteredSells.flatMap((sell) =>
          sell.SellItems?.map((item) => ({ sell, item }))
        )
      : filteredSells.map((sell) => ({ sell }));

  // Pagination calculations
  const totalPages = Math.ceil(tableRows.length / itemsPerPage);
  const paginatedRows = tableRows.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Format date for display
  const formatDate = (str) => new Date(str).toLocaleDateString("en-IN");

  // Handle view detail action, store data in localStorage and open new tab
  const handleView = (sell, item = null) => {
    const dataToStore = {
      sell,
      item,
      productsMap,
      reportType, // 👈 Add this
      fullProductsMap, // 👈 Add for product-wise and others
      items: sell.SellItems, // 👈 Add for product-wise and others
    };
    localStorage.setItem("sellDetailData", JSON.stringify(dataToStore));
    window.open("/sell-detail", "_blank");
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  // gst dynamic opts
  const gstTypesAvailable = (() => {
    let hasCGST = false;
    let hasSGST = false;
    let hasIGST = false;

    filteredSells.forEach((s) => {
      s.SellItems?.forEach((item) => {
        if (item?.cgst) hasCGST = true;
        if (item?.sgst) hasSGST = true;
        if (item?.igst) hasIGST = true;
      });
    });

    return { hasCGST, hasSGST, hasIGST };
  })();

  // Export to Excel functionality
  const exportToExcel = () => {
    if (tableRows.length === 0) {
      alert("No data to export.");
      return;
    }

    const dataToExport = tableRows.map(({ sell, item }) => {
      if (reportType === "product") {
        return {
          Date: formatDate(sell.date),
          Invoice: sell.invoiceNumber,
          Firm: firmsMap[sell.firmId] || "N/A",
          Customer: customersMap[sell.customerId] || "N/A",
          Product: productsMap[item.productId] || "N/A",
          HSN: fullProductsMap[item.productId]?.hsnCode || "N/A",
          ProductCode: fullProductsMap[item.productId]?.productCode || "N/A",
          Price: item.price,
          Quantity: item.quantity,
          CGST: item.cgst ?? "-",
          SGST: item.sgst ?? "-",
          IGST: item.igst ?? "-",
          Total: ((item.price || 0) * (item.quantity || 0)).toFixed(2),
        };
      } else {
        return {
          Date: formatDate(sell.date),
          Invoice: sell.invoiceNumber,
          Firm: firmsMap[sell.firmId] || "N/A",
          Customer: customersMap[sell.customerId] || "N/A",
          Quantity: sell.SellItems.reduce(
            (sum, it) => sum + (it.quantity || 0),
            0
          ),
          CGST: sell.SellItems[0]?.cgst ?? "-",
          SGST: sell.SellItems[0]?.sgst ?? "-",
          IGST: sell.SellItems[0]?.igst ?? "-",
          Total: sell.totalAmount.toFixed(2),
        };
      }
    });

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "SellReport");

    const filename = `sell-report-${new Date()
      .toISOString()
      .slice(0, 10)}.xlsx`;
    XLSX.writeFile(workbook, filename);
  };

  return (
    <div className="max-w-6xl mx-auto mt-10 p-6 bg-white shadow-md rounded-md">
      {/* Filters */}
      <div className="flex flex-wrap gap-4 justify-between mb-6 border-b pb-4">
        <div className="flex gap-2 items-center">
          <label>From:</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="border px-2 py-1 rounded"
          />
        </div>
        <div className="flex gap-2 items-center">
          <label>To:</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="border px-2 py-1 rounded"
          />
        </div>
        <div className="w-64">
          <Select
            placeholder="Select firm"
            value={firmOptions.find((f) => f.value === selectedFirm) || null}
            options={firmOptions}
            isClearable
            onChange={(opt) => setSelectedFirm(opt ? opt.value : null)}
          />
        </div>
        <div>
          <select
            value={reportType}
            onChange={(e) => {
              setReportType(e.target.value);
              setCurrentPage(1);
            }}
            className="border px-2 py-1.5 rounded"
          >
            <option value="product">Product-wise</option>
            <option value="bill">Bill-wise</option>
          </select>
        </div>
      </div>

      {/* Search & Pagination Controls */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <label>Show</label>
          <select
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="mx-2 border px-2 py-1 rounded"
          >
            {[10, 25, 50].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          entries
        </div>

        {/* export to excel  */}
        <button
          onClick={exportToExcel}
          className="bg-green-600 text-white px-3 py-1 rounded mb-4 hover:bg-green-700 flex items-center gap-2"
        >
          <FaFileExcel size={16} /> Export to Excel
        </button>

        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Search customer/invoice"
            className="border px-2 py-1 rounded"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button
            className="bg-blue-600 text-white px-3 py-1 rounded"
            onClick={() => setCurrentPage(1)}
          >
            Search
          </button>
        </div>
      </div>

      {/* Data Table */}
      <table className="min-w-full border border-gray-300 text-xs">
        <thead className="bg-gray-100 font-medium">
          <tr>
            <th className="border px-2 py-1 whitespace-nowrap font-medium">Sr. No.</th>

            {reportType === "product" && (
              <>
                <th className="border px-2 py-1 font-medium whitespace-nowrap">Product</th>
                <th className="border px-2 py-1 font-medium whitespace-nowrap">HSN Code</th>
                <th className="border px-2 py-1 font-medium whitespace-nowrap">Product Code</th>
                <th className="border px-2 py-1 font-medium whitespace-nowrap">Price</th>
              </>
            )}
            <th className="border px-2 py-1 font-medium whitespace-nowrap">Date</th>
            <th className="border px-2 py-1 font-medium whitespace-nowrap">Invoice Number</th>
            {/* <th className="border px-2 py-1">Firm</th> */}
            <th className="border px-2 py-1 font-medium whitespace-nowrap">Party Name</th>

            {gstTypesAvailable.hasCGST && (
              <th className="border px-2 py-1 font-medium whitespace-nowrap">CGST %</th>
            )}
            {gstTypesAvailable.hasSGST && (
              <th className="border px-2 py-1 font-medium whitespace-nowrap">SGST %</th>
            )}
            {gstTypesAvailable.hasIGST && (
              <th className="border px-2 py-1 font-medium whitespace-nowrap">IGST %</th>
            )}

            <th className="border px-2 py-1 font-medium whitespace-nowrap">Quantity</th>

            {reportType === "bill" && (
              <th className="border px-2 py-1 font-medium whitespace-nowrap">Total GST ₹</th>
            )}

            <th className="border px-2 py-1 font-medium whitespace-nowrap">Total Amount ₹</th> 
            <th className="border px-2 py-1 font-medium whitespace-nowrap">View</th>
          </tr>
        </thead>

        <tbody>
          {paginatedRows.length === 0 ? (
            <tr>
              <td
                colSpan={
                  (reportType === "product" ? 11 : 8) +
                  (gstTypesAvailable.hasCGST ? 1 : 0) +
                  (gstTypesAvailable.hasSGST ? 1 : 0) +
                  (gstTypesAvailable.hasIGST ? 1 : 0)
                }
                className="text-center py-4"
              >
                No records found.
              </td>
            </tr>
          ) : (
            paginatedRows.map(({ sell, item }, i) => (
              <tr
                key={`${sell.id}-${item?.id || "noitem"}`}
                className="hover:bg-gray-50"
              >
                <td className="border px-2 py-1 text-center whitespace-nowrap">
                  {(currentPage - 1) * itemsPerPage + i + 1}
                </td>

                {reportType === "product" && item && (
                  <>
                    <td className="border px-2 py-1 text-center whitespace-nowrap">
                      {productsMap[item.productId] || "N/A"}
                    </td>
                    <td className="border px-2 py-1 text-center whitespace-nowrap">
                      {fullProductsMap[item.productId]?.hsnCode || "N/A"}
                    </td>
                    <td className="border px-2 py-1 text-center whitespace-nowrap">
                      {fullProductsMap[item.productId]?.productCode || "N/A"}
                    </td>
                    <td className="border px-2 py-1 text-center whitespace-nowrap">
                      {item.price}
                    </td>
                  </>
                )}

                <td className="border px-2 py-1 text-center whitespace-nowrap">
                  {formatDate(sell.date)}
                </td>
                <td className="border px-2 py-1 text-center whitespace-nowrap">
                  {sell.invoiceNumber}
                </td>
                {/* <td className="border px-2 py-1 text-center">
                  {firmsMap[sell.firmId] || "N/A"}
                </td> */}
                <td className="border px-2 py-1 text-center whitespace-nowrap">
                  {customersMap[sell.customerId] || "N/A"}
                </td>

                {gstTypesAvailable.hasCGST && (
                  <td className="border px-2 py-1 text-center whitespace-nowrap">
                    {reportType === "product"
                      ? item?.cgst ?? "-"
                      : sell?.SellItems?.[0]?.cgst ?? "-"}
                  </td>
                )}
                {gstTypesAvailable.hasSGST && (
                  <td className="border px-2 py-1 text-center whitespace-nowrap">
                    {reportType === "product"
                      ? item?.sgst ?? "-"
                      : sell?.SellItems?.[0]?.sgst ?? "-"}
                  </td>
                )}
                {gstTypesAvailable.hasIGST && (
                  <td className="border px-2 py-1 text-center whitespace-nowrap">
                    {reportType === "product"
                      ? item?.igst ?? "-"
                      : sell?.SellItems?.[0]?.igst ?? "-"}
                  </td>
                )}

                <td className="border px-2 py-1 text-center whitespace-nowrap">
                  {reportType === "product"
                    ? item?.quantity
                    : sell?.SellItems?.reduce(
                        (sum, it) => sum + (it.quantity || 0),
                        0
                      )}
                </td>

                {reportType === "bill" && (
                  <td className="border px-2 py-1 text-center whitespace-nowrap">
                    {sell.totalGST?.toFixed(2) ?? "0.00"}
                  </td>
                )}

                <td className="border px-2 py-1 text-center whitespace-nowrap">
                  {reportType === "bill"
                    ? sell.totalAmount.toFixed(2)
                    : ((item?.price || 0) * (item?.quantity || 0)).toFixed(2)}
                </td>

                <td className="border px-2 py-1 text-center whitespace-nowrap">
                  <button
                    onClick={() => handleView(sell, item)}
                    title="View Details"
                    className="text-blue-600 hover:text-blue-800"
                  >
                    <FiEye size={18} />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Pagination component */}
      {totalPages > 1 && (
        <Pagination
          totalPages={totalPages}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
        />
      )}
    </div>
  );
};

export default SellReport;
