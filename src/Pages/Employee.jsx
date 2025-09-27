import React, { useState } from 'react';
import { UserPlus, Users, Settings } from 'lucide-react';
import AddEmployee from '../Components/AddEmployee';
import ListEmployees from '../Components/ListEmployees';


const ManageEmployees = () => <div className="p-5 bg-[#FFFFFF] mt-5">🔵 Manage Employees Component</div>;

const Employee = () => {
  const [selectedCard, setSelectedCard] = useState(0); // default to first card

  const EmployeePageData = [
    {
      title: 'Add Employee',
      icon: <UserPlus className="text-green-500 w-9 h-9" />,
      component: <AddEmployee />,
    },
    {
      title: 'List of Employees',
      icon: <Users className="text-purple-500 w-9 h-9" />,
      component: <ListEmployees />,
    },
    {
      title: 'Manage Employees',
      icon: <Settings className="text-blue-500 w-9 h-9" />,
      component: <ManageEmployees />,
    },
  ];

  return (
    <div className="min-h-screen p-3">
      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {EmployeePageData.map((card, idx) => {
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
        {selectedCard !== null && EmployeePageData[selectedCard].component}
      </div>
    </div>
  );
};

export default Employee;
