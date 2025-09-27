import React, { useState } from 'react';
import { FaFileInvoiceDollar, FaReceipt, FaCreditCard } from 'react-icons/fa';
import AdvSettlementEntry from '../Components/AdvSettlementEntry';
import AdvSettlementMaster from '../Components/AdvSettlementMaster';


const AdvanceType3 = () => (
  <div className="p-5 bg-[#FFFFFF] mt-5">💳 Advance Type 3 Settlement Details</div>
);

const AdvanceSettlement = () => {
  const [selectedType, setSelectedType] = useState(0);

  const settlementOptions = [
    {
      title: 'Adv. Settlement Entry',
      icon: <FaFileInvoiceDollar className="text-purple-500 w-9 h-9" />,
      component: <AdvSettlementEntry />,
    },
    {
      title: 'Adv. Settlement Master',
      icon: <FaReceipt className="text-indigo-500 w-9 h-9" />,
      component: <AdvSettlementMaster />,
    },
    {
      title: 'Type 3 Settlement',
      icon: <FaCreditCard className="text-pink-500 w-9 h-9" />,
      component: <AdvanceType3 />,
    },
  ];

  return (
    <div className="min-h-screen p-3">
      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {settlementOptions.map((option, idx) => {
          const isActive = selectedType === idx;
          return (
            <div
              key={idx}
              onClick={() => setSelectedType(idx)}
              className={`flex items-center justify-between p-5 rounded-lg shadow-md cursor-pointer transition-all
                ${isActive ? 'border-2 border-purple-600 bg-purple-50 font-semibold' : 'bg-white hover:bg-gray-50'}
              `}
            >
              {option.icon}
              <div className="text-right">
                <h4 className="text-gray-700 text-[1.2rem]">{option.title}</h4>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Component */}
      <div className="mt-6">
        {selectedType !== null && settlementOptions[selectedType].component}
      </div>
    </div>
  );
};

export default AdvanceSettlement;
