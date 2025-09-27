import React, { useState } from 'react';
import { FaTruck, FaClipboardList, FaFileAlt } from 'react-icons/fa';
import ChallanEntry from '../Components/ChallanEntry';
import ChallanMaster from '../Components/ChallanMaster';



const ChallanReports = () => (
  <div className="p-5 bg-[#FFFFFF] mt-5">📄 Delivery Challan Reports Component</div>
);

const DeliveryChallan = () => {
  const [selectedTab, setSelectedTab] = useState(0);

  const challanTabs = [
    {
      title: 'Challan Entry',
      icon: <FaTruck className="text-blue-500 w-9 h-9" />,
      component: <ChallanEntry />,
    },
    {
      title: 'Challan Master',
      icon: <FaClipboardList className="text-green-500 w-9 h-9" />,
      component: <ChallanMaster />,
    },
    {
      title: 'Challan Reports',
      icon: <FaFileAlt className="text-red-500 w-9 h-9" />,
      component: <ChallanReports />,
    },
  ];

  return (
    <div className="min-h-screen p-3">
      {/* Card Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {challanTabs.map((tab, idx) => {
          const isActive = selectedTab === idx;
          return (
            <div
              key={idx}
              onClick={() => setSelectedTab(idx)}
              className={`flex items-center justify-between p-5 rounded-lg shadow-md cursor-pointer transition-all
                ${isActive ? 'border-2 border-blue-600 bg-blue-50 font-semibold' : 'bg-white hover:bg-gray-50'}
              `}
            >
              {tab.icon}
              <div className="text-right">
                <h4 className="text-gray-700 text-[1.2rem]">{tab.title}</h4>
              </div>
            </div>
          );
        })}
      </div>

      {/* Active Component */}
      <div className="mt-6">
        {challanTabs[selectedTab].component}
      </div>
    </div>
  );
};

export default DeliveryChallan;