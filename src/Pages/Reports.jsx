import React, { useState } from 'react';
import {FaChartLine, FaBook, FaFileInvoiceDollar, FaFileInvoice,} from 'react-icons/fa';
import SellReport from '../Components/SellReport';
import PurchaseReport from '../Components/PurchaseReport';




const PurchaseLedger = () => <div className="p-5 bg-[#FFFFFF] mt-5">👥 Purchase Ledger Component</div>;
const SaleLedger = () => <div className="p-5 bg-[#FFFFFF] mt-5">👥 Sale Ledger Component</div>;

const Reports = () => {
  const [selectedCard, setSelectedCard] = useState(0); // default to first card (Sell Report)

  const ReportPageData = [
    {
      title: 'Sale Report',
      icon: <FaChartLine className="text-green-500 w-9 h-9" />,
      component: <SellReport />,
    },
    {
      title: 'Sale Ledger',
      icon: <FaBook className="text-blue-500 w-9 h-9" />,
      component: <SaleLedger />,
    },
    {
      title: 'Purchase Report',
      icon: <FaFileInvoiceDollar className="text-purple-500 w-9 h-9" />,
      component: <PurchaseReport />,
    },
        {
      title: 'Purchase Ledger',
      icon: <FaBook className="text-yellow-500 w-9 h-9" />,
      component: <PurchaseLedger />,
    },
  ];

  return (
    <div className="min-h-screen p-3">
      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {ReportPageData.map((card, idx) => {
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
        {selectedCard !== null && ReportPageData[selectedCard].component}
      </div>
    </div>
  );
};

export default Reports;
