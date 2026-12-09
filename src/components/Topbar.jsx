import React from 'react';

export default function Topbar({ isLoggedIn, userName, setIsLoggedIn, setAuthRole, setAuthTab, setAuthError, setIsAuthModalOpen }) {
  return (
    <div className="bg-slate-900 text-slate-300 text-xs py-2 px-4 border-b border-slate-800">
      <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
        <div className="flex items-center space-x-4">
          <span className="flex items-center gap-1.5 text-slate-300">✉️ khangmoto@gmail.com</span>
          <span className="hidden sm:inline text-slate-700">|</span>
          <span className="hidden sm:inline text-slate-400">Hệ thống Showroom Xe Máy Chính Hãng</span>
        </div>

        <div className="flex items-center space-x-4">
          <a href="https://zalo.me" target="_blank" rel="noreferrer" className="text-sky-400 hover:text-sky-300 font-bold flex items-center gap-1 transition">
            💬 Chat Zalo
          </a>
          <span className="text-amber-400 font-bold">📞 Hotline: 1800 1102</span>
          <span className="text-slate-700">|</span>
          
          {isLoggedIn ? (
            <div className="flex items-center space-x-2 text-sky-300 font-bold">
              <span>👤 Chào, {userName}</span>
              <button 
                onClick={() => {
                  if (typeof setIsLoggedIn === 'function') setIsLoggedIn();
                }} 
                className="text-red-400 hover:underline text-[11px] font-normal ml-1"
                title="Đăng xuất khỏi hệ thống"
              >
                (Thoát)
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-3 font-bold text-xs">
              <button 
                onClick={() => { 
                  if (setAuthRole) setAuthRole('CUSTOMER');
                  if (setAuthTab) setAuthTab('login'); 
                  if (setAuthError) setAuthError(''); 
                  if (setIsAuthModalOpen) setIsAuthModalOpen(true); 
                }} 
                className="hover:text-sky-300 transition text-slate-200 font-bold flex items-center gap-1"
                title="Đăng nhập hoặc đăng ký tài khoản"
              >
                🔑 Đăng nhập / Đăng ký
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}