import React, { useEffect, useState } from "react";
import axios from "axios";
import Select from "react-select";
import { useNavigate } from "react-router-dom";
import { FaTrash } from "react-icons/fa";

const ChallanEntry = () => {
  const baseURL = import.meta.env.VITE_BASE_URL;

  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [firms, setFirms] = useState([]);
  const [selectedFirm, setSelectedFirm] = useState(null);
  const [selectedFirmObj, setSelectedFirmObj] = useState(null);
  const [isGstApplicable, setIsGstApplicable] = useState(true);

  const [billType, setBillType] = useState("");
  const [invoicePrefix, setInvoicePrefix] = useState("");
  const [billNumber, setBillNumber] = useState("");

  const [partyType, setPartyType] = useState("sales");
  const [parties, setParties] = useState([]);
  const [selectedPartyId, setSelectedPartyId] = useState("");
  const [selectedParty, setSelectedParty] = useState(null);

  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [itemType, setItemType] = useState("withGST");
  const [transportationCharges, setTransportationCharges] = useState("");

  const navigate = useNavigate();

  // Fetch firms
  useEffect(() => {
    const fetchFirms = async () => {
      try {
        const userId = localStorage.getItem("userId");
        const res = await axios.get(`${baseURL}/firm/all`, {
          params: { userId },
        });
        setFirms(res.data);
      } catch (err) {
        console.error("Error fetching firms:", err);
      }
    };
    fetchFirms();
  }, [baseURL]);

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const userId = localStorage.getItem("userId");
        const res = await axios.get(`${baseURL}/product/all`, {
          params: { userId },
        });
        setProducts(res.data);
      } catch (err) {
        console.error("Error fetching products:", err);
      }
    };
    fetchProducts();
  }, [baseURL]);

  // Fetch parties
  useEffect(() => {
    const fetchParties = async () => {
      try {
        const userId = localStorage.getItem("userId");
        if (!userId) {
          setParties([]);
          return;
        }

        const res = await axios.get(`${baseURL}/customer/all`, {
          params: { userId },
        });

        setParties(Array.isArray(res.data) ? res.data : [res.data]);
      } catch (err) {
        console.error("Error fetching parties:", err);
      }
    };

    fetchParties();
  }, [baseURL]);

  useEffect(() => {
    const found = parties.find((p) => p.id === selectedPartyId);
    setSelectedParty(found || null);
  }, [selectedPartyId, parties]);

  // Fetch bill number
  // const fetchNextBillNumber = async (prefix) => {
  //   try {
  //     const res = await axios.get(`${baseURL}/challan-entry/preview`, {
  //       params: { prefix },
  //     });
  //     const lastNumber =
  //       parseInt(res.data.invoiceNumber?.split("-").pop()) || 0;
  //     const nextNumber = String(lastNumber + 1).padStart(3, "0");
  //     const newBillNumber = `${prefix}-${nextNumber}`;
  //     setBillNumber(newBillNumber);
  //     return newBillNumber; // <-- return here
  //   } catch (err) {
  //     console.error("Error fetching bill number:", err);
  //     const newBillNumber = `${prefix}-001`;
  //     setBillNumber(newBillNumber);
  //     return newBillNumber; // <-- return here
  //   }
  // };
  const fetchNextBillNumber = async (prefix) => {
  try {
    const res = await axios.get(`${baseURL}/challan-entry/preview`, {
      params: { prefix },
    });

    // Just use backend provided number directly
    const newBillNumber = res.data.invoiceNumber || `${prefix}-001`;

    setBillNumber(newBillNumber);
    return newBillNumber;
  } catch (err) {
    console.error("Error fetching bill number:", err);
    const newBillNumber = `${prefix}-001`;
    setBillNumber(newBillNumber);
    return newBillNumber;
  }
};


  useEffect(() => {
    if (!billType) {
      setInvoicePrefix("");
      setBillNumber("");
      return;
    }

    const prefix = billType === "auto" ? "AUTO-DELI" : "MANU-DELI";
    setInvoicePrefix(prefix);
    fetchNextBillNumber(prefix);
  }, [billType, baseURL]);

  // Form submit
  const handleSubmit = async () => {
    try {
      const userId = localStorage.getItem("userId");

      if (!userId) {
        alert("User ID missing, please login again.");
        return;
      }

      // Fetch the next bill number before submitting
      const billNumber = await fetchNextBillNumber(invoicePrefix);
      if (!billNumber) {
        alert("Failed to generate bill number, please try again.");
        return;
      }

      const payload = {
        billNumber,
        date,
        firmId: selectedFirm,
        partyId: selectedPartyId,
        isGstApplicable: Boolean(isGstApplicable),
        itemType: itemType || "withGST",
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

      await axios.post(`${baseURL}/challan-entry/add`, payload, {
        headers: {
          "Content-Type": "application/json",
          "x-user-id": userId,
        },
      });

      alert("Challan submitted successfully!");
      // ✅ Reset form states here
      setDate(new Date().toISOString().split("T")[0]); // YYYY-MM-DD
      setBillType("");
      setBillNumber("");
      setIsGstApplicable("");
      setSelectedFirm("");
      setSelectedFirmObj(null);
      setPartyType("sales");
      setSelectedPartyId("");
      setSelectedParty(null);
      setItemType("");
      setTransportationCharges("");
      setSelectedProduct(null);
      setSelectedProducts([]);
    } catch (error) {
      console.error("Submit error:", error);
      alert("Failed to submit challan.");
    }
  };

  const firmOptions = firms.map((firm) => ({
    value: firm.id,
    label: `${firm.firmName} (${firm.contact})`,
  }));

  const productOptions = products.map((product) => ({
    value: product.id,
    label: product.productName,
  }));

  const partyOptions = parties.map((p) => ({
    value: p.id,
    label: `${p.name} (${p.mobile || p.phone || ""})`,
  }));

  const gstOptions = [
    { value: true, label: "With GST" },
    { value: false, label: "Without GST" },
  ];

  const billTypeOptions = [
    { value: "auto", label: "Auto" },
    { value: "manual", label: "Manual" },
  ];

  const itemTypeOptions = [
    { value: "withGST", label: "Item with GST" },
    { value: "commonGST", label: "Item with Common GST" },
  ];

  return (
    <div>
      <div className="max-w-5xl mx-auto bg-white shadow p-5 rounded-lg">
        <div className="grid grid-cols-2 gap-8 mb-6">
          <div className="flex items-center gap-3">
            <label className="block whitespace-nowrap mb-1">Date :</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="border px-2 py-1 w-full rounded"
            />
          </div>

          <div className="flex items-center gap-3">
            <label className="block whitespace-nowrap mb-1">Bill Type :</label>
            <Select
              options={billTypeOptions}
              value={billTypeOptions.find((opt) => opt.value === billType)}
              onChange={(opt) => setBillType(opt ? opt.value : "")}
              placeholder="Select Bill Type"
              isClearable
              className="w-full px-2 py-1"
            />
          </div>

          {billType && (
            <div className="flex items-center gap-3">
              <label className="block whitespace-nowrap mb-1">
                Bill Number :
              </label>
              <input
                type="text"
                value={billNumber}
                onChange={(e) =>
                  billType === "manual" ? setBillNumber(e.target.value) : null
                }
                readOnly={billType === "auto"}
                className={`border px-2 py-1 w-full rounded ${
                  billType === "auto" ? "bg-blue-200" : ""
                }`}
                placeholder={billType === "manual" ? "Enter Bill Number" : ""}
              />
            </div>
          )}

          <div className="flex items-center gap-3">
            <label className="block whitespace-nowrap mb-1">Sale Type:</label>
            <Select
              options={gstOptions}
              value={gstOptions.find((opt) => opt.value === isGstApplicable)}
              onChange={(opt) => setIsGstApplicable(opt.value)}
              className="w-full px-2 py-1"
            />
          </div>

          <div className="flex items-center gap-3">
            <label className="block whitespace-nowrap mb-1">Firm :</label>
            <Select
              options={firmOptions}
              value={firmOptions.find((opt) => opt.value === selectedFirm)}
              onChange={(opt) => {
                const firmId = opt ? opt.value : null;
                setSelectedFirm(firmId);
                const firmObj = firms.find((f) => f.id === firmId);
                setSelectedFirmObj(firmObj || null);
              }}
              placeholder="Select Firm"
              isClearable
              className="w-full px-2 py-1"
            />
          </div>

          <div className="flex items-center gap-3">
            <label className="block whitespace-nowrap mb-1">Party Type :</label>
            <select
              value={partyType}
              onChange={(e) => {
                setPartyType(e.target.value);
                setSelectedPartyId("");
                setSelectedParty(null);
              }}
              className="border px-2 py-1 w-full rounded"
            >
              <option value="sales">Sales Party Name Wise</option>
              <option value="distributor">Distributor Firm Name Wise</option>
            </select>
          </div>

          <div className="flex items-center gap-3">
            <label className="block whitespace-nowrap mb-1">Party Name :</label>
            <Select
              options={partyOptions}
              value={partyOptions.find((opt) => opt.value === selectedPartyId)}
              onChange={(opt) => setSelectedPartyId(opt ? opt.value : "")}
              placeholder="Select Party"
              isClearable
              className="w-full px-2 py-1"
            />
          </div>

          <div className="flex items-center gap-3">
            <label className="block whitespace-nowrap mb-1">Item Type :</label>
            <Select
              options={itemTypeOptions}
              value={itemTypeOptions.find((opt) => opt.value === itemType)}
              onChange={(opt) => setItemType(opt ? opt.value : "withGST")}
              placeholder="Select Item Type"
              className="w-full px-2 py-1"
            />
          </div>

          <div className="flex items-center gap-3">
            <label className="block whitespace-nowrap mb-1">
              Transportation Charges :
            </label>
            <input
              type="text"
              value={transportationCharges}
              onChange={(e) => setTransportationCharges(e.target.value)}
              className="border px-2 py-1 w-full rounded"
              placeholder="Transportation Charges"
            />
          </div>
        </div>

        {selectedParty && (
          <div className="grid grid-cols-2 gap-8 border-t pt-4 mt-4">
            <div className="flex items-center gap-3">
              <label className="block mb-1">Address:</label>
              <input
                type="text"
                value={selectedParty.address || ""}
                readOnly
                className="border px-2 py-1 w-full bg-gray-100 rounded"
              />
            </div>

            <div className="flex items-center gap-3">
              <label className="block mb-1">Phone:</label>
              <input
                type="text"
                value={selectedParty.mobile || selectedParty.phone || ""}
                readOnly
                className="border px-2 py-1 w-full bg-gray-100 rounded"
              />
            </div>

            <div className="flex items-center gap-3">
              <label className="block mb-1">Email:</label>
              <input
                type="text"
                value={selectedParty.email || ""}
                readOnly
                className="border px-2 py-1 w-full bg-gray-100 rounded"
              />
            </div>

            <div className="flex items-center gap-3">
              <label className="block mb-1 whitespace-nowrap">
                GST Number:
              </label>
              <input
                type="text"
                value={selectedParty.gstNumber || ""}
                readOnly
                className="border px-2 py-1 w-full bg-gray-100 rounded"
              />
            </div>
          </div>
        )}

        {/* Product selection */}
        <div className="flex items-center justify-center gap-4 mt-6 border-t pt-5">
          <div className="flex items-center gap-3 w-[50%]">
            <label className="block whitespace-nowrap mb-1">
              Product Name :
            </label>
            <Select
              options={productOptions}
              value={productOptions.find(
                (opt) => opt.value === selectedProduct
              )}
              onChange={(opt) => {
                const product = products.find((p) => p.id === opt?.value);
                if (
                  product &&
                  !selectedProducts.some((p) => p.id === product.id)
                ) {
                  setSelectedProducts([
                    ...selectedProducts,
                    {
                      ...product,
                      quantity: 1,
                      discount: 0,
                      gst: 0,
                      price: product.price || 0,
                    },
                  ]);
                }
                setSelectedProduct(null);
              }}
              placeholder="Select Product"
              className="w-full"
            />
          </div>
          <button
            onClick={() => navigate("/products")}
            type="button"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            New Product
          </button>
        </div>
      </div>

      {/* Products table */}
      <div className="overflow-x-auto mt-6 max-w-6xl mx-auto bg-white shadow p-5 rounded-md">
        <table className="w-full border border-gray-300 rounded text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="border border-gray-300 px-3 py-1 whitespace-nowrap font-normal">
                Sr. No.
              </th>
              <th className="border border-gray-300 px-3 py-1 whitespace-nowrap font-normal">
                Product
              </th>
              <th className="border border-gray-300 px-3 py-1 whitespace-nowrap font-normal">
                HSN Code
              </th>
              <th className="border border-gray-300 px-3 py-1 whitespace-nowrap font-normal">
                Product Code
              </th>
              <th className="border border-gray-300 px-3 py-1 whitespace-nowrap font-normal">
                UOM
              </th>
              <th className="border border-gray-300 px-3 py-1 whitespace-nowrap font-normal">
                Total Stock
              </th>
              <th className="border border-gray-300 px-3 py-1 whitespace-nowrap font-normal">
                Price
              </th>
              <th className="border border-gray-300 px-3 py-1 whitespace-nowrap font-normal">
                Qty
              </th>
              <th className="border border-gray-300 px-3 py-1 whitespace-nowrap font-normal">
                Discount
              </th>
              <th className="border border-gray-300 px-3 py-1 whitespace-nowrap font-normal">
                GST %
              </th>
              <th className="border border-gray-300 px-3 py-1 whitespace-nowrap font-normal">
                Action
              </th>
              <th className="border border-gray-300 px-3 py-1 whitespace-nowrap font-normal">
                Amount
              </th>
            </tr>
          </thead>
          <tbody>
            {selectedProducts.map((product, index) => {
              const gstRate = product.gst || 0;
              const discount = product.discount || 0;
              const quantity = product.quantity || 0;
              const price = product.price || 0;

              const amount = quantity * price;
              const discountedAmount = amount - (amount * discount) / 100;
              const gstAmount = (discountedAmount * gstRate) / 100;
              const totalAmount = discountedAmount + gstAmount;

              return (
                <tr key={product.id} className="text-center">
                  <td className="border px-2 py-1">{index + 1}</td>
                  <td className="border px-2 py-1 whitespace-nowrap">
                    {product.productName}
                  </td>
                  <td className="border px-2 py-1">{product.hsnCode}</td>
                  <td className="border px-2 py-1 whitespace-nowrap">
                    {product.productCode}
                  </td>
                  <td className="border px-2 py-1">{product.unit}</td>
                  <td className="border px-2 py-1">{product.totalQuantity}</td>
                  <td className="border px-2 py-1">{product.price}</td>
                  <td className="border px-2 py-1">
                    <input
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => {
                        const val = Math.max(1, parseInt(e.target.value) || 1);
                        const updated = [...selectedProducts];
                        updated[index].quantity = val;
                        setSelectedProducts(updated);
                      }}
                      className="w-16 border px-2 py-1 rounded"
                    />
                  </td>
                  <td className="border px-2 py-1">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={discount}
                      onChange={(e) => {
                        let val = parseFloat(e.target.value);
                        if (isNaN(val) || val < 0) val = 0;
                        if (val > 100) val = 100;
                        const updated = [...selectedProducts];
                        updated[index].discount = val;
                        setSelectedProducts(updated);
                      }}
                      className="w-16 border px-2 py-1 rounded"
                    />
                  </td>
                  <td className="border px-2 py-1">
                    {itemType === "commonGST" ? (
                      <select
                        value={gstRate}
                        onChange={(e) => {
                          const gstVal = parseFloat(e.target.value) || 0;
                          const updated = [...selectedProducts];
                          updated[index].gst = gstVal;
                          setSelectedProducts(updated);
                        }}
                        className="w-20 border px-2 py-1 rounded"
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
                        value={gstRate}
                        onChange={(e) => {
                          const gstVal = Math.max(
                            0,
                            parseFloat(e.target.value) || 0
                          );
                          const updated = [...selectedProducts];
                          updated[index].gst = gstVal;
                          setSelectedProducts(updated);
                        }}
                        className="w-16 border px-2 py-1 rounded"
                      />
                    )}
                  </td>
                  {/* 🟡 Moved Delete button here */}
                  <td className="border px-2 py-1">
                    <button
                      onClick={() => {
                        const updated = selectedProducts.filter(
                          (_, i) => i !== index
                        );
                        setSelectedProducts(updated);
                      }}
                    >
                      <FaTrash className="text-red-600 hover:text-red-800 cursor-pointer" />
                    </button>
                  </td>
                  {/* ⬇️ Amount comes after Delete */}
                  <td className="border px-2 py-1">{totalAmount.toFixed(2)}</td>
                </tr>
              );
            })}

            {/* No products row */}
            {selectedProducts.length === 0 && (
              <tr>
                <td
                  colSpan={12}
                  className="text-center py-4 text-gray-500 italic"
                >
                  No products added
                </td>
              </tr>
            )}

            {/* Totals */}
            {selectedProducts.length > 0 &&
              (() => {
                const subtotal = selectedProducts.reduce((acc, p) => {
                  const quantity = p.quantity || 0;
                  const price = p.price || 0;
                  const discount = p.discount || 0;
                  const gst = p.gst || 0;

                  const amount = quantity * price;
                  const discountedAmount = amount - (amount * discount) / 100;
                  const gstAmount = (discountedAmount * gst) / 100;
                  const total = discountedAmount + gstAmount;

                  return acc + total;
                }, 0);

                const transportation = parseFloat(transportationCharges) || 0;
                const grandTotal = subtotal + transportation;

                return (
                  <>
                    <tr>
                      <td
                        colSpan={11}
                        className="text-right font-semibold px-3 py-2 border"
                      >
                        Subtotal
                      </td>
                      <td className="px-3 py-2 border text-right">
                        {subtotal.toFixed(2)}
                      </td>
                    </tr>
                    <tr>
                      <td
                        colSpan={11}
                        className="text-right font-semibold px-3 py-2 border"
                      >
                        Transportation Charges
                      </td>
                      <td className="px-3 py-2 border text-right">
                        {transportation.toFixed(2)}
                      </td>
                    </tr>
                    <tr className="bg-gray-100 font-bold">
                      <td colSpan={11} className="text-right px-3 py-2 border">
                        Grand Total
                      </td>
                      <td className="px-3 py-2 border text-right">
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
          className="bg-blue-600 text-white px-16 py-2 rounded hover:bg-blue-700"
          disabled={
            selectedProducts.length === 0 || !selectedFirm || !selectedPartyId
          }
        >
          Submit Challan
        </button>
      </div>
    </div>
  );
};

export default ChallanEntry;
