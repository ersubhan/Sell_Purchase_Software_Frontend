import React, { useState } from 'react';
import { ArchiveRestore } from 'lucide-react';
import { HiOutlineClipboardDocumentList } from "react-icons/hi2";
import { FaBoxesPacking } from "react-icons/fa6";
import AddProduct from '../Components/AddProduct';
import ListProducts from '../Components/ListProducts';
import ProductStock from '../Components/ProductStock';
import ProductStockMaster from '../Components/ProductStockMaster';





const Products = () => {
  const [selectedCard, setSelectedCard] = useState(0); // default to first card (Add Product)

  const ProductPageData = [
    {
      title: 'Add Product',
      icon: <ArchiveRestore className="text-green-500 w-9 h-9" />,
      component: <AddProduct />,
    },
    {
      title: 'List Of Products',
      icon: <HiOutlineClipboardDocumentList className="text-red-500 w-9 h-9" />,
      component: <ListProducts />,
    },
    {
      title: 'Product Stock',
      icon: <FaBoxesPacking className="text-blue-500 w-9 h-9" />,
      component: <ProductStock />,
    },
        {
      title: 'Stock Master',
      icon: <FaBoxesPacking className="text-blue-500 w-9 h-9" />,
      component: <ProductStockMaster />,
    },
  ];

  return (
    <div className="min-h-screen p-3">
      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {ProductPageData.map((card, idx) => {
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
        {selectedCard !== null && ProductPageData[selectedCard].component}
      </div>
    </div>
  );
};


export default Products;
