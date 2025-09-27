import React, { useState } from 'react';
import {
  FileText,
  ReceiptText,
  BookText,
  BookOpenText,
} from 'lucide-react'; 
import SellEntryReceipt from '../Components/SellEntryReceipt';
import SaleEntryMaster from '../Components/SaleEntryMaster';
import PurchaseEntryReceipt from '../Components/PurchaseEntryReceipt';
import PurchaseEntryMaster from '../Components/PurchaseEntryMaster';



const Receipt = () => {
  const [selectedCard, setSelectedCard] = useState(0);

  const receiptPageData = [
    {
      title: 'Sale Entry Receipt',
      icon: <ReceiptText className="text-green-500 w-8 h-8" />,
      component: <SellEntryReceipt />,
    },
    {
      title: 'Sale Entry Master',
      icon: <BookText className="text-purple-500 w-8 h-8" />,
      component: <SaleEntryMaster />,
    },
    {
      title: 'Purchase Entry Receipt',
      icon: <FileText className="text-blue-500 w-8 h-8" />,
      component: <PurchaseEntryReceipt />,
    },
    {
      title: 'Purchase Entry Master',
      icon: <BookOpenText className="text-yellow-500 w-8 h-8" />,
      component: <PurchaseEntryMaster />,
    },
  ];

  return (
    <div className="min-h-screen p-4">
      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
        {receiptPageData.map((card, idx) => {
          const isActive = selectedCard === idx;
          return (
            <div
              key={idx}
              onClick={() => setSelectedCard(idx)}
              className={`flex items-center justify-between p-4 rounded-lg shadow-sm cursor-pointer transition-all
                ${isActive ? 'border-2 border-green-500 bg-green-50 font-semibold' : 'bg-white hover:bg-gray-50'}
              `}
            >
              {card.icon}
              <div className="text-right">
                <h4 className="text-gray-700 text-[1rem] whitespace-nowrap">{card.title}</h4>
              </div>
            </div>
          );
        })}
      </div>

      {/* Component Render */}
      <div className="mt-6">
        {selectedCard !== null && receiptPageData[selectedCard].component}
      </div>
    </div>
  );
};

export default Receipt;
