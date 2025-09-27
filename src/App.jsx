import React from "react";
import { Route, Routes, Navigate } from "react-router-dom";
import Login from "./Pages/Login";
import AdminLayout from "./Components/AdminLayout";
import Dashboard from "./Components/Dashboard";
import Products from "./Pages/Products";
import Category from "./Pages/Category";
import Customers from "./Pages/Customers";
import Sells from "./Pages/Sells";
import Purchase from "./Pages/Purchase";
import Payments from "./Pages/Payments";
import Reports from "./Pages/Reports";
import Lasers from "./Pages/Lasers";
import Firm from "./Pages/Firm";
import InvoiceBill from "./Components/InvoiceBill";
import PurchaseParty from "./Pages/PurchaseParty";
import PurchaseBillPreview from "./Components/PurchaseBillPreview";
import { isTokenExpired } from "./utils/tokenHelper.js";
import SellDetailView from "./Components/SellDetailView.jsx";
import PurchaseDetailView from "./Components/PurchaseDetailView.jsx";
import Receipt from "./Pages/Receipt.jsx";
import AdvanceSettlement from "./Pages/AdvanceSettlement.jsx";
import DeliveryChallan from "./Pages/DeliveryChallan.jsx";
import ChallanPreview from "./Components/ChallanBillPreview.jsx";
import QuotationPage from "./Pages/QuotationPage.jsx";
import QuotationPreview from "./Components/QuotationPreview.jsx";
import Employee from "./Pages/Employee.jsx";



const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem('role');

  if (!token || isTokenExpired(token)) {
    localStorage.clear(); // remove stale data
    return <Navigate to="/login" replace />;
  }

  return children;
};

const App = () => {
  return (
    <div>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          {/* Nested routes */}
          <Route index element={<Dashboard />} />
          <Route path="category" element={<Category />} />
          <Route path="firm" element={<Firm />} />
          <Route path="customers" element={<Customers />} />
          <Route path="products" element={<Products />} />
          <Route path="sells" element={<Sells />} />
          <Route path="entry-receipt" element={<Receipt />} />
          <Route path="purchase" element={<Purchase />} />
          <Route path="purchase-party" element={<PurchaseParty />} />
          <Route path="payments" element={<Payments />} />
          <Route path="reports" element={<Reports />} />
          <Route path="lasers" element={<Lasers />} />
          <Route path="advance-settlement" element={<AdvanceSettlement />} />
          <Route path="delivery-challan" element={<DeliveryChallan />} />
          <Route path="quotation-entry" element={<QuotationPage />} />
          <Route path="employee" element={<Employee />} />
           {/* invoice preview route */}
          
        </Route>
        <Route path="/invoice-preview" element={<InvoiceBill />} />
        <Route path="/purchase-invoice-preview" element={<PurchaseBillPreview />} />
        <Route path="/sell-detail" element={<SellDetailView />} />
        <Route path="/purchase-detail" element={<PurchaseDetailView />} />
        <Route path="/challan-entry-preview" element={<ChallanPreview />} />
        <Route path="quotation-entry-preview" element={<QuotationPreview />} />
      </Routes>
    </div>
  );
};

export default App;
