import React, { useState } from 'react';
import { FaMoneyCheckAlt, FaMoneyBillWave } from 'react-icons/fa';

const OnlinePayment = () => <div className="p-5 bg-[#FFFFFF] mt-5">🟢 Online Payment Component</div>;
const CardPayment = () => <div className="p-5 bg-[#FFFFFF] mt-5">💵 Card Payment Component</div>;
const CashPayment = () => <div className="p-5 bg-[#FFFFFF] mt-5">💵 Cash Payment Component</div>;

const Payments = () => {
  const [selectedCard, setSelectedCard] = useState(0); // default to first card (Online Payment)

  const PaymentPageData = [
    {
      title: 'Online Payment',
      icon: <FaMoneyCheckAlt className="text-green-500 w-9 h-9" />,
      component: <OnlinePayment />,
    },
        {
      title: 'Card Payment',
      icon: <FaMoneyCheckAlt className="text-green-500 w-9 h-9" />,
      component: <CardPayment />,
    },
    {
      title: 'Cash Payment',
      icon: <FaMoneyBillWave className="text-blue-500 w-9 h-9" />,
      component: <CashPayment />,
    },
  ];

  return (
    <div className="min-h-screen p-3">
      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PaymentPageData.map((card, idx) => {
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
        {selectedCard !== null && PaymentPageData[selectedCard].component}
      </div>
    </div>
  );
};

export default Payments;
