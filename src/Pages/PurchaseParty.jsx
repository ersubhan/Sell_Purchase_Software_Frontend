import React, { useState } from 'react';
import { ShoppingCart, ClipboardList, Settings } from 'lucide-react';
import AddPurchaseParty from '../Components/AddPurchaseParty';
import ListPurchaseParties from '../Components/ListPurchaseParties';


const ManagePurchaseParty = () => <div className="p-5 bg-[#FFFFFF] mt-5">🔵 Manage Purchase Party Component</div>;

const PurchaseParty = () => {
  const [selectedCard, setSelectedCard] = useState(0); // default to first card

  const PurchasePartyPageData = [
    {
      title: 'Add Purchase Party',
      icon: <ShoppingCart className="text-green-500 w-9 h-9" />,
      component: <AddPurchaseParty />,
    },
    {
      title: 'List Purchase Parties',
      icon: <ClipboardList className="text-red-500 w-9 h-9" />,
      component: <ListPurchaseParties />,
    },
    {
      title: 'Manage Purchase Party',
      icon: <Settings className="text-blue-500 w-9 h-9" />,
      component: <ManagePurchaseParty />,
    },
  ];

  return (
    <div className="min-h-screen p-3">
      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PurchasePartyPageData.map((card, idx) => {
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
        {selectedCard !== null && PurchasePartyPageData[selectedCard].component}
      </div>
    </div>
  );
};

export default PurchaseParty;
