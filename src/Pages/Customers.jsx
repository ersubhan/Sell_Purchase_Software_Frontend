import React, { useState } from 'react';
import { ArchiveRestore, QrCode } from 'lucide-react';
import { HiOutlineClipboardDocumentList } from "react-icons/hi2";
import AddCustomer from '../Components/AddCustomer';
import ListCustomers from '../Components/ListCustomers';



const ManageCustomer = () => <div className="p-5 bg-[#FFFFFF] mt-5">🔵 Manage Customer Component</div>;

const Customers = () => {
  const [selectedCard, setSelectedCard] = useState(0); // default to first card

  const CustomerPageData = [
    {
      title: 'Add Customer',
      icon: <ArchiveRestore className="text-green-500 w-9 h-9" />,
      component: <AddCustomer />,
    },
    {
      title: 'List Customers',
      icon: <HiOutlineClipboardDocumentList className="text-red-500 w-9 h-9" />,
      component: <ListCustomers />,
    },
    {
      title: 'Manage Customer',
      icon: <QrCode className="text-blue-500 w-9 h-9" />,
      component: <ManageCustomer />,
    },
  ];

  return (
    <div className="min-h-screen p-3">
      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {CustomerPageData.map((card, idx) => {
          const isActive = selectedCard === idx;
          return (
            <div
              key={idx}
              onClick={() => setSelectedCard(idx)}
              className={`flex items-center justify-between p-5 rounded-lg shadow-md cursor-pointer transition-all
                ${isActive ? 'border-2 border-blue-500 bg-blue-50 font-semibold' : 'bg-white hover:bg-gray-50'}
              `}
            >
              {card.icon}
              <div className="text-right">
                <h4 className="text-gray-700 text-[1.2rem]">{card.title}</h4>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Component */}
      <div className="mt-6">
        {selectedCard !== null && CustomerPageData[selectedCard].component}
      </div>
    </div>
  );
};

export default Customers;
