import React from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { Outlet } from 'react-router-dom';




const AdminLayout = () => {

  
  return (
    <div className="flex flex-col h-screen bg-[#EEF2F6] overflow-hidden">
      {/* Navbar at the top */}
      <Navbar />

      {/* Content area with Sidebar and main Outlet */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />

        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
