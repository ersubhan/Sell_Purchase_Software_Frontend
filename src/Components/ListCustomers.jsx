import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import Pagination from "./Pagination";

const ListCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");

  // pagination logic
  const [currentPage, setCurrentPage] = useState(1);
  const filteredCustomers = customers.filter((cust) =>
    `${cust.name} ${cust.mobile}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );
  const totalPages = Math.ceil(filteredCustomers.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentCustomers = filteredCustomers.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  const baseURL = import.meta.env.VITE_BASE_URL;

  const fetchStates = async () => {
    try {
      const res = await axios.get(`${baseURL}/state/all`);
      setStates(res.data);
    } catch (err) {
      console.error("Failed to load states", err);
    }
  };

  const fetchCities = async () => {
    try {
      const allCities = [];

      for (const state of states) {
        const res = await axios.get(`${baseURL}/city/all/${state.id}`);
        allCities.push(...res.data);
      }

      setCities(allCities);
    } catch (err) {
      console.error("Failed to load cities", err);
    }
  };

  const fetchCustomers = async () => {
    try {
      const userId = localStorage.getItem("userId");
      if (!userId) {
        setError("User not authenticated.");
        setCustomers([]);
        return;
      }

      setLoading(true);
      const res = await axios.get(`${baseURL}/customer/all`, {
        params: { userId }, // Send userId to filter
      });
      const sorted = res.data.sort((a, b) => a.id - b.id);
      setCustomers(sorted);
      setError("");
    } catch (err) {
      setError("Failed to load customers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStates();
    fetchCustomers();
  }, []);

  useEffect(() => {
    if (states.length > 0) {
      fetchCities();
    }
  }, [states]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this customer?"))
      return;

    try {
      await axios.delete(`${baseURL}/customer/delete/${id}`);
      setCustomers((prev) => prev.filter((c) => c.id !== id));
      alert("Customer deleted successfully.");
    } catch (err) {
      alert("Failed to delete customer");
    }
  };

  const handleEdit = (id) => {
    const customer = customers.find((c) => c.id === id);
    if (!customer) return;
    setEditingCustomer({
      ...customer,
      state: customer.State?.id || "",
      city: customer.City?.id || "",
    });

    setIsEditModalOpen(true);
  };

  const handleEditChange = (e) => {
    if (!editingCustomer) return;
    const { name, value } = e.target;
    setEditingCustomer((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingCustomer) return;

    const {
      id,
      name,
      email,
      mobile,
      address,
      companyName,
      gstNumber,
      stateType,
      state,
      city,
    } = editingCustomer;

    const payload = {
      name,
      email,
      mobile,
      address,
      companyName,
      gstNumber,
      stateType,
      state,
      city,
    };

    try {
      await axios.put(`${baseURL}/customer/edit/${id}`, payload);
      setCustomers((prev) =>
        prev.map((cust) => (cust.id === id ? { ...cust, ...payload } : cust))
      );
      alert("Customer updated successfully");
      setIsEditModalOpen(false);
      setEditingCustomer(null);
    } catch (err) {
      console.error(err);
      alert("Failed to update customer");
    }
  };

  const closeModal = () => {
    setIsEditModalOpen(false);
    setEditingCustomer(null);
  };

  if (loading) return <p>Loading customers...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="max-w-6xl mx-auto mt-10 p-4 bg-white shadow-md rounded-md">
      <div className="flex flex-wrap items-center justify-between mb-4 border-b pb-4">
        {/* Show Entries */}
        <div className="flex items-center gap-2 mb-2 sm:mb-0">
          <label className="font-medium">Show</label>
          <select
            className="border px-2 py-1 rounded text-sm"
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(parseInt(e.target.value));
              setCurrentPage(1);
            }}
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
          <span className="text-sm">entries</span>
        </div>

        {/* Search */}
        <div className="flex items-center gap-2">
          <label htmlFor="search" className="font-medium whitespace-nowrap">
            Search:
          </label>
          <input
            id="search"
            type="text"
            placeholder="Search name or mobile"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="border px-2 py-1 rounded w-full sm:w-64"
          />
        </div>
      </div>

      <table className="min-w-full table-auto border-collapse border border-gray-300 text-sm">
        <thead>
          <tr className="bg-gray-100">
            <th className="border px-3 py-2 whitespace-nowrap font-normal">Sr. No.</th>
            <th className="border px-3 py-2 whitespace-nowrap font-normal">Name</th>
            <th className="border px-3 py-2 whitespace-nowrap font-normal">Email</th>
            <th className="border px-3 py-2 whitespace-nowrap font-normal">Mobile</th>
            <th className="border px-3 py-2 whitespace-nowrap font-normal">Company Name</th>
            <th className="border px-3 py-2 whitespace-nowrap font-normal">GST Number</th>
            <th className="border px-3 py-2 whitespace-nowrap font-normal">Address</th>
            <th className="border px-3 py-2 whitespace-nowrap font-normal">City</th>
            <th className="border px-3 py-2 whitespace-nowrap font-normal">State</th>
            <th className="border px-3 py-2 whitespace-nowrap font-normal">Edit</th>
            <th className="border px-3 py-2 whitespace-nowrap font-normal">Delete</th>
          </tr>
        </thead>
        <tbody>
          {currentCustomers.length === 0 ? (
            <tr>
              <td colSpan="11" className="text-center py-4">
                No customers found.
              </td>
            </tr>
          ) : (
            currentCustomers.map(
              (
                {
                  id,
                  name,
                  email,
                  mobile,
                  address,
                  companyName,
                  gstNumber,
                  State,
                  City,
                },
                index
              ) => (
                <tr key={id} className="hover:bg-gray-50">
                  <td className="border px-3 py-2">
                    {indexOfFirstItem + index + 1}
                  </td>
                  <td className="border px-3 py-2">{name}</td>
                  <td className="border px-3 py-2">{email}</td>
                  <td className="border px-3 py-2">{mobile}</td>
                  <td className="border px-3 py-2">{companyName}</td>
                  <td className="border px-3 py-2">{gstNumber}</td>
                  <td className="border px-3 py-2">{address}</td>
                  <td className="border px-3 py-2">{City?.citynm}</td>
                  <td className="border px-3 py-2">{State?.statename}</td>
                  <td className="border px-2 py-1 text-center">
                    <button
                      onClick={() => handleEdit(id)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <FiEdit size={17} />
                    </button>
                  </td>
                  <td className="border px-2 py-1 text-center">
                    <button
                      onClick={() => handleDelete(id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <FiTrash2 size={17} />
                    </button>
                  </td>
                </tr>
              )
            )
          )}
        </tbody>

        {totalPages > 1 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(page) => setCurrentPage(page)}
          />
        )}
      </table>

      {/* Edit Modal */}
      {isEditModalOpen && editingCustomer && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-lg shadow-md w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4 text-center">
              Edit Customer
            </h2>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <input
                type="text"
                name="name"
                value={editingCustomer?.name || ""}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Name"
                required
              />
              <input
                type="email"
                name="email"
                value={editingCustomer?.email || ""}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Email"
                required
              />
              <input
                type="text"
                name="mobile"
                value={editingCustomer?.mobile || ""}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Mobile"
                required
              />
              <input
                type="text"
                name="companyName"
                value={editingCustomer?.companyName || ""}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Company Name"
              />
              <input
                type="text"
                name="gstNumber"
                value={editingCustomer?.gstNumber || ""}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="GST Number"
              />
              <input
                type="text"
                name="address"
                value={editingCustomer?.address || ""}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="Address"
              />
              <select
                name="state"
                value={editingCustomer.state || ""}
                onChange={(e) => {
                  handleEditChange(e);
                  setEditingCustomer((prev) => ({ ...prev, city: "" }));
                }}
                required
                className="w-full border px-3 py-2 rounded"
              >
                <option value="">Select State</option>
                {states.map((state) => (
                  <option key={state.id} value={state.id}>
                    {state.statename}
                  </option>
                ))}
              </select>
              <select
                name="city"
                value={editingCustomer.city || ""}
                onChange={handleEditChange}
                required
                className="w-full border px-3 py-2 rounded"
              >
                <option value="">Select City</option>
                {editingCustomer.state ? (
                  cities
                    .filter((c) => c.stateId === Number(editingCustomer.state))
                    .map((city) => (
                      <option key={city.id} value={city.id}>
                        {city.citynm}
                      </option>
                    ))
                ) : (
                  <option value="">Select a state first</option>
                )}
              </select>
              <div className="flex gap-4 mt-2">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="stateType"
                    value="in_state"
                    checked={editingCustomer.stateType === "in_state"}
                    onChange={handleEditChange}
                  />
                  In-State
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="stateType"
                    value="out_of_state"
                    checked={editingCustomer.stateType === "out_of_state"}
                    onChange={handleEditChange}
                  />
                  Out-of-State
                </label>
              </div>

              {/* <input
                type="text"
                name="stateType"
                value={editingCustomer?.stateType || ""}
                onChange={handleEditChange}
                className="w-full border px-3 py-2 rounded"
                placeholder="State Type (e.g. in_state)"
              /> */}
              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ListCustomers;
