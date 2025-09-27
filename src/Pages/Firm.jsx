import React, { useState } from 'react';
import { Building2, ClipboardList, Settings2 } from 'lucide-react';
import AddFirm from '../Components/AddFirm';
import ListFirm from '../Components/ListFirm';


const ManageFirms = () => <div className="p-5 bg-[#FFFFFF] mt-5">🔵 Manage Firms Component</div>;

const Firm = () => {
  const [selectedCard, setSelectedCard] = useState(0);

  const FirmPageData = [
    {
      title: 'Add Firm',
      icon: <Building2 className="text-green-600 w-9 h-9" />,
      component: <AddFirm />,
    },
    {
      title: 'List of Firms',
      icon: <ClipboardList className="text-red-500 w-9 h-9" />,
      component: <ListFirm />,
    },
    {
      title: 'Manage Firms',
      icon: <Settings2 className="text-blue-500 w-9 h-9" />,
      component: <ManageFirms />,
    },
  ];

  return (
    <div className="min-h-screen p-3">
      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {FirmPageData.map((card, idx) => {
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
        {selectedCard !== null && FirmPageData[selectedCard].component}
      </div>
    </div>
  );
};

export default Firm;
