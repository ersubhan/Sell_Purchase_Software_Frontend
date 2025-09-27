import React, { useEffect, useState } from "react";
import axios from "axios";
import Select from "react-select";
import { useNavigate } from "react-router-dom";
import { FaTrash } from "react-icons/fa";

const QuotationEntry = () => {
  const baseURL = import.meta.env.VITE_BASE_URL;

  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [reference, setReference] = useState(""); // Reference field
  const [billType, setBillType] = useState("");
  const [invoicePrefix, setInvoicePrefix] = useState("");
  const [quotationNumber, setQuotationNumber] = useState("");
  const [isGstApplicable, setIsGstApplicable] = useState(true);
  const [itemType, setItemType] = useState("withGST");
  const [transportationCharges, setTransportationCharges] = useState("");

  const [firms, setFirms] = useState([]);
  const [selectedFirm, setSelectedFirm] = useState(null);
  const [selectedFirmObj, setSelectedFirmObj] = useState(null);

  const [parties, setParties] = useState([]);
  const [selectedPartyId, setSelectedPartyId] = useState("");
  const [selectedParty, setSelectedParty] = useState(null);

  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedProducts, setSelectedProducts] = useState([]);

  const navigate = useNavigate();

  // Fetch firms, parties, products (as in ChallanEntry)
  useEffect(() => {
    const fetchData = async () => {
      const userId = localStorage.getItem("userId");
      if (!userId) return;

      try {
        const [firmRes, partyRes, prodRes] = await Promise.all([
          axios.get(`${baseURL}/firm/all`, { params: { userId } }),
          axios.get(`${baseURL}/customer/all`, { params: { userId } }),
          axios.get(`${baseURL}/product/all`, { params: { userId } }),
        ]);
        setFirms(firmRes.data);
        setParties(
          Array.isArray(partyRes.data) ? partyRes.data : [partyRes.data]
        );
        setProducts(prodRes.data);
      } catch (err) {
        console.error("Fetch error:", err);
      }
    };
    fetchData();
  }, [baseURL]);

  useEffect(() => {
    const found = parties.find((p) => p.id === selectedPartyId);
    setSelectedParty(found || null);
  }, [selectedPartyId, parties]);

  const fetchNextQuotationNumber = async (prefix) => {
    const userId = localStorage.getItem("userId");
    try {
      const res = await axios.get(`${baseURL}/quotation-entry/preview`, {
        params: { prefix, userId },
      });
      const num = res.data.quotationNumber || `${prefix}-001`;
      setQuotationNumber(num);
      return num;
    } catch (err) {
      console.error("Error fetching quotation number:", err);
      const fallback = `${prefix}-001`;
      setQuotationNumber(fallback);
      return fallback;
    }
  };

  useEffect(() => {
    if (!billType) {
      setInvoicePrefix("");
      setQuotationNumber("");
      return;
    }
    const prefix = billType === "auto" ? "AUTO-QUO" : "MANU-QUO";
    setInvoicePrefix(prefix);
    fetchNextQuotationNumber(prefix);
  }, [billType]);

  const handleSubmit = async () => {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      alert("Please log in again.");
      return;
    }

    const quoNum = await fetchNextQuotationNumber(invoicePrefix);
    if (!quoNum) {
      alert("Cannot generate quotation number.");
      return;
    }

    const payload = {
      quotationNumber: quoNum,
      date,
      reference,
      firmId: selectedFirm,
      partyId: selectedPartyId,
      isGstApplicable,
      itemType,
      transportationCharges: parseFloat(transportationCharges) || 0,
      userId,
      products: selectedProducts.map((p) => ({
        productId: p.id,
        hsnCode: p.hsnCode || null,
        productCode: p.productCode || null,
        uom: p.unit || null,
        quantity: p.quantity,
        price: p.price,
        gst: p.gst || 0,
        discount: p.discount || 0,
      })),
    };

    try {
      await axios.post(`${baseURL}/quotation-entry/add`, payload, {
        headers: { "Content-Type": "application/json", "x-user-id": userId },
      });
      alert("Quotation submitted!");
      // Reset form:
      setDate(new Date().toISOString().slice(0, 10));
      setReference("");
      setBillType("");
      setInvoicePrefix("");
      setQuotationNumber("");
      setIsGstApplicable(true);
      setItemType("withGST");
      setTransportationCharges("");
      setSelectedFirm(null);
      setSelectedFirmObj(null);
      setSelectedPartyId(null);
      setSelectedParty(null);
      setSelectedProduct(null);
      setSelectedProducts([]);
    } catch (err) {
      console.error("Submission error:", err);
      alert("Submission failed.");
    }
  };

  return (
    <div>
      <div className="max-w-5xl mx-auto p-6 bg-gray-50 rounded-md shadow">
        <div className="grid grid-cols-2 gap-6">
          {/* Date */}
          <div className="flex items-center gap-3">
            <label className="block whitespace-nowrap">Date :</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="border px-2 py-1 w-full rounded"
            />
          </div>
          {/* Quotation Type */}
          <div className="flex items-center gap-3">
            <label className="block whitespace-nowrap">Quotation Type :</label>
            <Select
              className="w-full px-2 py-1"
              options={[
                { value: "auto", label: "Auto" },
                { value: "manual", label: "Manual" },
              ]}
              value={[
                { value: "auto", label: "Auto" },
                { value: "manual", label: "Manual" },
              ].find((opt) => opt.value === billType)}
              onChange={(opt) => setBillType(opt?.value || "")}
              isClearable
            />
          </div>
          {/* Quotation Number */}
          {billType && (
            <div className="flex items-center gap-3">
              <label className="block whitespace-nowrap">
                Quotation Number:
              </label>
              <input
                type="text"
                value={quotationNumber}
                onChange={(e) =>
                  billType === "manual" && setQuotationNumber(e.target.value)
                }
                readOnly={billType === "auto"}
                className={`border px-2 py-1 w-full rounded ${
                  billType === "auto" ? "bg-blue-100" : ""
                }`}
              />
            </div>
          )}
          {/* Reference */}
          <div className="flex items-center gap-3">
            <label className="block whitespace-nowrap">Reference By:</label>
            <input
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="Optional"
              className="border px-2 py-1 w-full rounded"
            />
          </div>
          {/* Firm */}
          <div className="flex items-center gap-3">
            <label className="block whitespace-nowrap">Firm Name :</label>
            <Select
              className="w-full px-2 py-1"
              options={firms.map((f) => ({ value: f.id, label: f.firmName }))}
              value={
                selectedFirm
                  ? firms
                      .map((f) => ({ value: f.id, label: f.firmName }))
                      .find((opt) => opt.value === selectedFirm)
                  : null
              }
              onChange={(opt) => {
                setSelectedFirm(opt?.value ?? null);
                setSelectedFirmObj(opt ?? null);
              }}
              isClearable
            />
          </div>
          {/* Party */}
          <div className="flex items-center gap-3">
            <label className="block whitespace-nowrap">Party Name :</label>
            <Select
              className="w-full px-2 py-1"
              options={parties.map((p) => ({ value: p.id, label: p.name }))}
              value={
                selectedPartyId
                  ? parties
                      .map((p) => ({ value: p.id, label: p.name }))
                      .find((opt) => opt.value === selectedPartyId)
                  : null
              }
              onChange={(opt) => setSelectedPartyId(opt?.value ?? null)}
              isClearable
            />
          </div>
          {/* GST Applicable */}
          <div className="flex items-center gap-3">
            <label className="block whitespace-nowrap">Sale Type :</label>
            <Select
              className="w-full px-2 py-1"
              options={[
                { value: true, label: "With GST" },
                { value: false, label: "Without GST" },
              ]}
              value={[
                { value: true, label: "With GST" },
                { value: false, label: "Without GST" },
              ].find((opt) => opt.value === isGstApplicable)}
              onChange={(opt) => setIsGstApplicable(opt.value)}
              isClearable={false}
            />
          </div>
          {/* Item Type */}
          <div className="flex items-center gap-3">
            <label className="block whitespace-nowrap">Item Type :</label>
            <Select
              className="w-full px-2 py-1"
              options={[
                { value: "withGST", label: "Item with GST" },
                { value: "commonGST", label: "Item with Common GST" },
              ]}
              value={[
                { value: "withGST", label: "Item with GST" },
                { value: "commonGST", label: "Item with Common GST" },
              ].find((opt) => opt.value === itemType)}
              onChange={(opt) => setItemType(opt.value)}
              isClearable={false}
            />
          </div>
          {/* Transportation */}
          <div className="flex items-center gap-3">
            <label className="block whitespace-nowrap">
              Transportation Charges :
            </label>
            <input
              type="number"
              value={transportationCharges}
              onChange={(e) => setTransportationCharges(e.target.value)}
              className="border px-2 py-1 w-full rounded"
              placeholder="0.00"
            />
          </div>
        </div>

        {/* Party Info */}
        {selectedParty && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t pt-4 mt-4">
            <div className="flex items-center gap-3">
              <label htmlFor="party-address" className="block mb-1">
                Address:
              </label>
              <input
                id="party-address"
                type="text"
                value={selectedParty.address || ""}
                readOnly
                className="border px-2 py-1 w-full bg-gray-100 rounded cursor-not-allowed"
              />
            </div>

            <div className="flex items-center gap-3">
              <label htmlFor="party-phone" className="block mb-1">
                Phone:
              </label>
              <input
                id="party-phone"
                type="text"
                value={selectedParty.mobile || selectedParty.phone || ""}
                readOnly
                className="border px-2 py-1 w-full bg-gray-100 rounded cursor-not-allowed"
              />
            </div>

            <div className="flex items-center gap-3">
              <label htmlFor="party-email" className="block mb-1">
                Email:
              </label>
              <input
                id="party-email"
                type="text"
                value={selectedParty.email || ""}
                readOnly
                className="border px-2 py-1 w-full bg-gray-100 rounded cursor-not-allowed"
              />
            </div>

            <div className="flex items-center gap-3">
              <label
                htmlFor="party-gst"
                className="block mb-1 whitespace-nowrap"
              >
                GST Number:
              </label>
              <input
                id="party-gst"
                type="text"
                value={selectedParty.gstNumber || ""}
                readOnly
                className="border px-2 py-1 w-full bg-gray-100 rounded cursor-not-allowed"
              />
            </div>
          </div>
        )}

        {/* Product Selection + New */}
        <div className="flex items-center justify-center gap-4 mt-6 border-t pt-5">
          <div className="flex items-center gap-3 w-[50%]">
            <label className="block whitespace-nowrap">Product Name :</label>
            <Select
              className="w-full"
              options={products.map((p) => ({
                value: p.id,
                label: p.productName,
              }))}
              value={
                selectedProduct
                  ? products
                      .map((p) => ({ value: p.id, label: p.productName }))
                      .find((opt) => opt.value === selectedProduct)
                  : null
              }
              onChange={(opt) => {
                const pr = products.find((p) => p.id === opt?.value);
                if (pr && !selectedProducts.some((sp) => sp.id === pr.id)) {
                  setSelectedProducts([
                    ...selectedProducts,
                    {
                      ...pr,
                      quantity: 1,
                      discount: 0,
                      gst: 0,
                      price: pr.price || 0,
                    },
                  ]);
                }
                setSelectedProduct(null);
              }}
              isClearable
            />
          </div>
          <button
            type="button"
            onClick={() => navigate("/products")}
            className="bg-blue-600 text-white px-4 py-2 rounded"
          >
            New Product
          </button>
        </div>
      </div>

      {/* Products Table */}
      <div className="overflow-x-auto mt-6 max-w-6xl mx-auto bg-white shadow p-5 rounded-md">
        <table className="w-full text-sm border">
          <thead className="bg-gray-100">
            <tr>
              {[
                "Sr. No.",
                "Product",
                "HSN",
                "Code",
                "UOM",
                "Stock",
                "Price",
                "Qty",
                "Discount",
                "GST %",
                "Action",
                "Amount",
              ].map((col) => (
                <th
                  key={col}
                  className="border px-2 py-1 whitespace-nowrap font-normal"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {selectedProducts.length === 0 && (
              <tr>
                <td
                  colSpan={12}
                  className="text-center py-4 italic text-gray-500"
                >
                  No products added
                </td>
              </tr>
            )}
            {selectedProducts.map((p, idx) => {
              const amount = p.quantity * p.price;
              const discounted = amount - (amount * (p.discount || 0)) / 100;
              const gstAmt = (discounted * (p.gst || 0)) / 100;
              const total = discounted + gstAmt;
              return (
                <tr key={p.id} className="text-center">
                  <td className="border px-2 py-1 whitespace-nowrap">
                    {idx + 1}
                  </td>
                  <td className="border px-2 py-1 whitespace-nowrap">
                    {p.productName}
                  </td>
                  <td className="border px-2 py-1 whitespace-nowrap">
                    {p.hsnCode}
                  </td>
                  <td className="border px-2 py-1 whitespace-nowrap">
                    {p.productCode}
                  </td>
                  <td className="border px-2 py-1 whitespace-nowrap">
                    {p.unit}
                  </td>
                  <td className="border px-2 py-1 whitespace-nowrap">
                    {p.totalQuantity}
                  </td>
                  <td className="border px-2 py-1 whitespace-nowrap">
                    {p.price}
                  </td>
                  <td className="border px-2 py-1 whitespace-nowrap">
                    <input
                      type="number"
                      min="1"
                      value={p.quantity}
                      onChange={(e) => {
                        const val = Math.max(1, parseInt(e.target.value) || 1);
                        const upd = [...selectedProducts];
                        upd[idx].quantity = val;
                        setSelectedProducts(upd);
                      }}
                      className="w-16 border px-1 rounded"
                    />
                  </td>
                  <td className="border px-2 py-1">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={p.discount}
                      onChange={(e) => {
                        let val = parseFloat(e.target.value);
                        if (isNaN(val) || val < 0) val = 0;
                        if (val > 100) val = 100;
                        const upd = [...selectedProducts];
                        upd[idx].discount = val;
                        setSelectedProducts(upd);
                      }}
                      className="w-16 border px-1 rounded"
                    />
                  </td>
                  <td className="border px-2 py-1">
                    {itemType === "commonGST" ? (
                      <select
                        value={p.gst}
                        onChange={(e) => {
                          const gstVal = parseFloat(e.target.value) || 0;
                          const upd = [...selectedProducts];
                          upd[idx].gst = gstVal;
                          setSelectedProducts(upd);
                        }}
                        className="w-20 border px-1 rounded"
                      >
                        <option value={5}>5%</option>
                        <option value={12}>12%</option>
                        <option value={18}>18%</option>
                      </select>
                    ) : (
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={p.gst}
                        onChange={(e) => {
                          const gstVal = Math.max(
                            0,
                            parseFloat(e.target.value) || 0
                          );
                          const upd = [...selectedProducts];
                          upd[idx].gst = gstVal;
                          setSelectedProducts(upd);
                        }}
                        className="w-16 border px-1 rounded"
                      />
                    )}
                  </td>
                  <td className="border px-2 py-1">
                    <button
                      onClick={() =>
                        setSelectedProducts(
                          selectedProducts.filter((_, i) => i !== idx)
                        )
                      }
                    >
                      <FaTrash className="text-red-600 hover:text-red-800" />
                    </button>
                  </td>
                  <td className="border px-2 py-1">{total.toFixed(2)}</td>
                </tr>
              );
            })}
            {/* Totals */}
            {selectedProducts.length > 0 &&
              (() => {
                const subtotal = selectedProducts.reduce((acc, p) => {
                  const amount = p.quantity * p.price || 0;
                  const discounted =
                    amount - (amount * (p.discount || 0)) / 100;
                  const gstAmt = (discounted * (p.gst || 0)) / 100;
                  return acc + discounted + gstAmt;
                }, 0);
                const transport = parseFloat(transportationCharges) || 0;
                const grandTotal = subtotal + transport;
                return (
                  <>
                    <tr>
                      <td
                        colSpan={11}
                        className="text-right font-semibold px-2 py-1 border"
                      >
                        Subtotal
                      </td>
                      <td className="text-right px-2 py-1 border">
                        {subtotal.toFixed(2)}
                      </td>
                    </tr>
                    <tr>
                      <td
                        colSpan={11}
                        className="text-right font-semibold px-2 py-1 border"
                      >
                        Transportation Charges
                      </td>
                      <td className="text-right px-2 py-1 border">
                        {transport.toFixed(2)}
                      </td>
                    </tr>
                    <tr className="bg-gray-100 font-bold">
                      <td colSpan={11} className="text-right px-2 py-1 border">
                        Grand Total
                      </td>
                      <td className="text-right px-2 py-1 border">
                        {grandTotal.toFixed(2)}
                      </td>
                    </tr>
                  </>
                );
              })()}
          </tbody>
        </table>
      </div>

      {/* Submit Button */}
      <div className="flex justify-end mt-6">
        <button
          onClick={handleSubmit}
          disabled={
            selectedProducts.length === 0 || !selectedFirm || !selectedPartyId
          }
          className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2 rounded disabled:opacity-50"
        >
          Submit Quotation
        </button>
      </div>
    </div>
  );
};

export default QuotationEntry;
