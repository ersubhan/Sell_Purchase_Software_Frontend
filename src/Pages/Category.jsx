import React, { useState } from 'react';
import { ArchiveRestore, QrCode } from 'lucide-react';
import { HiOutlineClipboardDocumentList } from "react-icons/hi2";
import AddCategory from '../Components/AddCategory';
import ListCategories from '../Components/ListCategories';



const ManageCategory = () => <div className="p-5 bg-[#FFFFFF] mt-5">🔵 Manage Category Component</div>;

const Category = () => {
  const [selectedCard, setSelectedCard] = useState(0); // default to first card

  const CategoryPageData = [
    {
      title: 'Add Category',
      icon: <ArchiveRestore className="text-green-500 w-9 h-9" />,
      component: <AddCategory />,
    },
    {
      title: 'List Of Categories',
      icon: <HiOutlineClipboardDocumentList className="text-red-500 w-9 h-9" />,
      component: <ListCategories />,
    },
    {
      title: 'Manage Category',
      icon: <QrCode  className="text-blue-500 w-9 h-9" />,
      component: <ManageCategory />,
    },
  ];

  return (
    <div className="min-h-screen p-3">
      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {CategoryPageData.map((card, idx) => {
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
        {selectedCard !== null && CategoryPageData[selectedCard].component}
      </div>
    </div>
  );
};


export default Category;
