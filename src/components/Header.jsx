          import React from 'react';
import logoImg from '../assets/Logo.png';

export default function Header({ 
  handleNavClick, 
  setIsAuthModalOpen, 
  isLoggedIn, 
  userName, 
  cartCount, 
  setIsCartOpen,
  setIsOrdersOpen,
  orderCount = 0,
  isAdmin = false,
  setIsProfileOpen
}) {
  return (
    <header className="bg-white border-b border-slate-200 relative z-20 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        
        {/* LOGO KHANG MOTO */}
        <div 
          onClick={() => handleNavClick('HOME')}
          className="cursor-pointer flex items-center gap-3"
        >
        <div className="h-16 md:h-24 flex items-center justify-center">
            <img 
              src={logoImg} 
              alt="Khang Moto Logo" 
              className="h-full w-auto object-contain group-hover:scale-105 transition duration-300 drop-shadow-sm"
            />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight leading-none">
              KHANG MOTO
            </h1>
            <p className="text-[10px] font-bold text-sky-600 tracking-widest mt-1 uppercase">
              XE MÁY • PHỤ TÙNG • PHỤ KIỆN
            </p>
          </div>
        </div>


        {/* NÚT TÁC VỤ: ADMIN (CHỈ HIỆN KHI ĐÃ ĐĂNG NHẬP ADMIN) - ĐƠN HÀNG - GIỎ HÀNG - TÀI KHOẢN */}
        <div className="flex items-center gap-2">
          
          {/* 📍 NÚT QUẢN TRỊ ADMIN (Ẩn hoàn toàn với khách, chỉ hiện khi tài khoản là ADMIN) */}
          {isAdmin && (
            <button 
              onClick={() => handleNavClick && handleNavClick('ADMIN_DASHBOARD')}
              className="px-3 py-2 rounded-lg text-xs font-black transition flex items-center gap-1.5 shadow-md uppercase tracking-wider bg-red-600 hover:bg-red-700 text-white"
              title="Vào Trang Quản Trị Admin"
            >
              <span>⚙️</span>
              <span className="hidden sm:inline">Quản Trị Admin</span>
            </button>
          )}

          {/* 1. NÚT ĐƠN HÀNG CỦA TÔI */}
          <button 
            onClick={() => setIsOrdersOpen && setIsOrdersOpen(true)}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 relative border border-slate-200"
            title="Xem lịch sử đơn hàng"
          >
            <span>📦</span>
            <span className="hidden sm:inline">Đơn hàng</span>
            {orderCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow">
                {orderCount}
              </span>
            )}
          </button>

          {/* 2. NÚT GIỎ HÀNG */}
          <button 
            onClick={() => setIsCartOpen(true)}
            className="bg-slate-900 hover:bg-slate-800 text-white p-2 rounded-lg transition relative flex items-center justify-center min-w-[38px] h-[36px]"
            title="Giỏ hàng"
          >
            <span className="text-sm">🛒</span>
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow">
                {cartCount}
              </span>
            )}
          </button>

          {/* 3. NÚT TÀI KHOẢN */}
          <button 
            onClick={() => (isLoggedIn && setIsProfileOpen ? setIsProfileOpen(true) : setIsAuthModalOpen(true))}
            className="bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold px-3 py-2 rounded-lg text-xs transition flex items-center gap-1.5 border border-sky-100"
            title={isLoggedIn ? 'Xem hồ sơ cá nhân & đổi mật khẩu' : 'Đăng nhập / Đăng ký'}
          >
            <span>👤</span>
            <span>{isLoggedIn ? userName : 'Tài Khoản'}</span>
          </button>

        </div>

      </div>
    </header>
  );
}
          