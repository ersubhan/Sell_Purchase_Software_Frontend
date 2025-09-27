import React, { useState } from 'react';
import { FileText, ReceiptText, StickyNote } from 'lucide-react'; // use whichever fits best
import { HiOutlineClipboardDocumentList } from "react-icons/hi2";
import QuotationEntry from '../Components/QuotationEntry';
import QuotationMaster from '../Components/QuotationMaster';


const ManageQuotations = () => <div className="p-5 bg-[#FFFFFF] mt-5">🔧 Manage Quotations Component</div>;

const QuotationPage = () => {
  const [selectedCard, setSelectedCard] = useState(0);

  const QuotationPageData = [
    {
      title: 'Create Quotation',
      icon: <FileText className="text-green-700 w-9 h-9" />,
      component: <QuotationEntry />,
    },
    {
      title: 'Quotation Master',
      icon: <HiOutlineClipboardDocumentList className="text-green-700 w-9 h-9" />,
      component: <QuotationMaster />,
    },
    {
      title: 'Manage Quotations',
      icon: <StickyNote className="text-green-700 w-9 h-9" />,
      component: <ManageQuotations />,
    },
  ];

  return (
    <div className="min-h-screen p-3">
      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {QuotationPageData.map((card, idx) => {
          const isActive = selectedCard === idx;
          return (
            <div
              key={idx}
              onClick={() => setSelectedCard(idx)}
              className={`flex items-center justify-between p-5 rounded-lg shadow-md cursor-pointer transition-all
                ${isActive ? 'border-2 border-green-600 bg-fuchsia-50 font-semibold' : 'bg-white hover:bg-gray-50'}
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
        {selectedCard !== null && QuotationPageData[selectedCard].component}
      </div>
    </div>
  );
};

export default QuotationPage;
