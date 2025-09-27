import React, { useState } from 'react';
import { ArchiveRestore, QrCode } from 'lucide-react';
import { HiOutlineClipboardDocumentList } from "react-icons/hi2";
import AddPurchase from '../Components/AddPurchase';
import ListPurchases from '../Components/ListPurchases';

const PrintPurchaseBarcode = () => <div className="p-5 bg-[#FFFFFF] mt-5">🔴 Print Purchase Barcode Component</div>;

const Purchase = () => {
  const [selectedCard, setSelectedCard] = useState(0); // Default to first card

  const PurchasePageData = [
    {
      title: 'Purchase Form',
      icon: <ArchiveRestore className="text-green-500 w-9 h-9" />,
      component: <AddPurchase />,
    },
    {
      title: 'List of Purchases',
      icon: <HiOutlineClipboardDocumentList className="text-red-500 w-9 h-9" />,
      component: <ListPurchases />,
    },
    {
      title: 'Print Barcode',
      icon: <QrCode className="text-blue-500 w-9 h-9" />,
      component: <PrintPurchaseBarcode />,
    },
  ];

  return (
    <div className="min-h-screen p-3">
      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PurchasePageData.map((card, idx) => {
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
        {selectedCard !== null && PurchasePageData[selectedCard].component}
      </div>
    </div>
  );
};

export default Purchase;
