import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiEye } from "react-icons/fi";
import Pagination from "./Pagination";

const ListSells = () => {
  const [sells, setSells] = useState([]);
  const [productsMap, setProductsMap] = useState({});
  const [customers, setCustomers] = useState([]);
  const [firms, setFirms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");



    // pagination logic
      const filteredSells = sells.filter((s) => {
      const d = new Date(s.date);
      const fromOK = !fromDate || d >= new Date(fromDate);
      const toOK = !toDate || d <= new Date(toDate);
      const term = searchTerm.toLowerCase();
      const match = (
        s.invoiceNumber.toLowerCase().includes(term) ||
        (customerMap[s.customerId]?.toLowerCase().includes(term) ?? false)
      );
      return fromOK && toOK && match;
    });


  const totalPages = Math.ceil(filteredSells.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentSells = filteredSells.slice(indexOfFirstItem, indexOfLastItem);
  


  

  const baseURL = import.meta.env.VITE_BASE_URL;

  // Get userId from localStorage
  const userId = localStorage.getItem("userId");

  useEffect(() => {
    if (!userId) {
      setError("User not logged in.");
      setLoading(false);
      return;
    }
    fetchSells();
    fetchProducts();
    fetchCustomers();
    fetchFirms();
  }, [userId]);

  const fetchFirms = async () => {
    try {
      const res = await axios.get(`${baseURL}/firm/all`, {
        params: { userId },
      });
      setFirms(res.data);
    } catch {
      console.error("Failed to load firms");
    }
  };

  const fetchSells = async () => {
    try {
      setLoading(true);
      // Send userId as a query parameter to fetch sells related to that user
      const res = await axios.get(`${baseURL}/sell/get-bill`, {
        params: { userId },
      });

      const sorted = res.data.sort((a, b) => a.id - b.id);
      setSells(sorted);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Failed to load sells data");
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${baseURL}/product/all`, {
        params: { userId },
      });
      const map = {};
      res.data.forEach((p) => {
        map[p.id] = p.productName;
      });
      setProductsMap(map);
    } catch {
      console.error("Failed to load products");
    }
  };

  const fetchCustomers = async () => {
    try {
      const res = await axios.get(`${baseURL}/customer/all`, {
        params: { userId },
      });
      setCustomers(res.data);
    } catch {
      console.error("Failed to load customers");
    }
  };

  const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString("en-IN");

  const handleView = (sell) => {
    const invoiceData = {
      ...sell,
      customerName: customerMap[sell.customerId] || sell.customerId,
      firmName: firmMap[sell.firmId] || sell.firmId,
      SellItems: sell.SellItems.map((item) => ({
        ...item,
        productName: productsMap[item.productId] || item.productId,
      })),
    };
    localStorage.setItem("invoiceData", JSON.stringify(invoiceData));
    window.open(
      "/invoice-preview",
      "_blank",
      "width=900,height=700,scrollbars=yes,resizable=yes"
    );
  };

  if (loading) return <p>Loading sales data...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  // Create firm and customer maps for quick lookup
  const firmMap = {};
  firms.forEach((f) => {
    firmMap[f.id] = f.firmName;
  });

  const customerMap = {};
  customers.forEach((c) => {
    customerMap[c.id] = c.name;
  });

  return (
    <div className="max-w-6xl mx-auto mt-10 p-6 bg-white shadow-md rounded-md">

      {/* TOP: Date Range Filter */}
      <div className="flex justify-around mb-10 border-b pb-6 flex-wrap gap-4">
        <div className="flex items-center gap-2">
          <label className="font-medium text-sm">From Date:</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="border px-2 py-1 rounded text-sm"
          />
        </div>

        <div className="flex items-center gap-2">
          <label className="font-medium text-sm">To Date:</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="border px-2 py-1 rounded text-sm"
          />
        </div>

        <div className="self-center">
          <button
            onClick={() => setCurrentPage(1)}
            className="bg-blue-600 text-white text-sm px-2 py-1 rounded hover:bg-blue-700"
          >
            Search
          </button>
        </div>
      </div>

{/* SECOND ROW: Show Entries + Search */}
<div className="flex flex-wrap items-center justify-between mb-10 border-b pb-6">
  <div className="flex items-center gap-2">
    <label className="block font-medium text-sm">Show</label>
    <select
      className="border px-2 py-1 rounded text-sm"
      value={itemsPerPage}
      onChange={(e) => {
        setCurrentPage(1);
        setItemsPerPage(parseInt(e.target.value));
      }}
    >
      <option value={10}>10</option>
      <option value={25}>25</option>
      <option value={50}>50</option>
      <option value={100}>100</option>
    </select>
    <span className="text-sm">entries</span>
  </div>

  <div className="flex items-center gap-2">
    <input
      type="text"
      placeholder="Search customer or invoice"
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
      className="border px-2 py-1 rounded text-sm"
    />
    <button
      onClick={() => setCurrentPage(1)}
      className="bg-blue-600 text-white px-2 py-1 text-sm rounded hover:bg-blue-700"
    >
      Search
    </button>
  </div>
</div>


      <table className="min-w-full table-auto border border-gray-300 mt-10 text-sm">
        <thead className="bg-gray-100">
          <tr>
            <th className="border px-4 py-2 font-normal whitespace-nowrap">Sr. No.</th>
            <th className="border px-4 py-2 font-normal whitespace-nowrap">Invoice Number</th>
            <th className="border px-4 py-2 font-normal whitespace-nowrap">Date</th>
            <th className="border px-4 py-2 font-normal whitespace-nowrap">Customer Name</th>
            <th className="border px-4 py-2 font-normal whitespace-nowrap">Firm Name</th>
            <th className="border px-4 py-2 font-normal whitespace-nowrap">GST</th>
            <th className="border px-4 py-2 font-normal whitespace-nowrap">Total</th>
            <th className="border px-4 py-2 font-normal whitespace-nowrap">View</th>
          </tr>
        </thead>
        <tbody>
          {currentSells.length === 0 ? (
            <tr>
              <td colSpan="8" className="text-center py-4">
                No sales found.
              </td>
            </tr>
          ) : (
            currentSells.map((sell, index) => (
              <tr key={sell.id} className="hover:bg-gray-50">
                <td className="border px-4 py-2 text-center">{indexOfFirstItem + index + 1}</td>
                <td className="border px-4 py-2 text-center">
                  {sell.invoiceNumber}
                </td>
                <td className="border px-4 py-2 text-center">
                  {formatDate(sell.date)}
                </td>
                <td className="border px-4 py-2 text-center">
                  {customerMap[sell.customerId] || sell.customerId}
                </td>
                <td className="border px-4 py-2 text-center">
                  {firmMap[sell.firmId] || sell.firmId}
                </td>
                <td className="border px-4 py-2 text-center">
                  {sell.gstApplicable ? "Yes" : "No"}
                </td>
                <td className="border px-4 py-2 text-center">
                  {sell.totalAmount} ₹
                </td>
                <td className="border px-4 py-2 text-center">
                  <button
                    onClick={() => handleView(sell)}
                    className="text-blue-600 hover:text-blue-800"
                    title="View Details"
                  >
                    <FiEye size={20} />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={(page) => setCurrentPage(page)}
        />
      )}
    </div>
  );
};

export default ListSells;
