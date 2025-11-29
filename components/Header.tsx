import React from 'react';
import { Menu, Truck } from './IconComponents';

export const Header: React.FC = () => {
  return (
    <header className="bg-red-700 text-white p-4 shadow-md sticky top-0 z-50">
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <div className="bg-white p-1.5 rounded-lg">
            <Truck className="text-red-700 w-6 h-6" />
          </div>
          <span className="font-bold text-xl tracking-tight">Yalidine</span>
        </div>
        <button className="p-2 hover:bg-red-800 rounded-full transition-colors">
          <Menu className="w-6 h-6 text-white" />
        </button>
      </div>
    </header>
  );
};