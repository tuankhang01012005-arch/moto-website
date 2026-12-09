import React, { useState } from 'react';
import { menuItems } from '../data/mockData';

export default function Navbar({ activeNav, handleNavClick }) {
  const [openSubMenuId, setOpenSubMenuId] = useState(null);

  return (
    <header className="bg-slate-900 text-white shadow-lg sticky top-0 z-40 border-b-2 border-blue-600">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center">
        {menuItems.map((item) => {
          const isOpen = openSubMenuId === item.id;
          return (
            <div 
              key={item.id} 
              className="relative group"
              onMouseEnter={() => setOpenSubMenuId(item.id)}
              onMouseLeave={() => setOpenSubMenuId(null)}
            >
              <button
                onClick={() => {
                  setOpenSubMenuId(null);
                  handleNavClick(item.id);
                }}
                className={`flex items-center space-x-1.5 px-4 py-3.5 text-xs font-black uppercase tracking-wider transition ${
                  activeNav === item.id 
                    ? 'bg-blue-600 text-white border-b-2 border-amber-400' 
                    : 'text-slate-200 hover:bg-blue-800 hover:text-white'
                }`}
              >
                <span>{item.label}</span>
                {item.subMenu && <span className="text-[9px] text-slate-400 group-hover:text-amber-400 transition-transform group-hover:rotate-180">▼</span>}
              </button>

              {item.subMenu && isOpen && (
                <div className="absolute left-0 top-full w-52 bg-slate-900 border border-slate-700 shadow-2xl z-50 py-1.5 rounded-b-xl overflow-hidden">
                  {item.subMenu.map((sub, sIdx) => (
                    <button
                      key={sIdx}
                      onClick={() => {
                        setOpenSubMenuId(null); // 🔥 Đóng menu ngay lập tức khi bấm chọn!
                        handleNavClick(item.id, sub.name);
                      }}
                      className="w-full text-left px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-blue-600 hover:text-white transition flex items-center justify-between border-b border-slate-800 last:border-0"
                    >
                      <span>{sub.name}</span>
                      <span className="text-blue-400 group-hover:text-white">›</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </header>
  );
}