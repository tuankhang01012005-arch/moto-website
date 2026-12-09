import React from 'react';

export default function AuthModal({
  isAuthModalOpen,
  setIsAuthModalOpen,
  authTab,
  setAuthTab,
  authError,
  setAuthError,
  fullName,
  setFullName,
  emailOrPhone,
  setEmailOrPhone,
  password,
  setPassword,
  confirmPassword,
  setConfirmPassword,
  loading,
  handleAuthSubmit
}) {
  if (!isAuthModalOpen) return null;

  const onSubmitForm = (e) => {
    e.preventDefault();
    if (handleAuthSubmit) {
      handleAuthSubmit(e, 'CUSTOMER');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border transition-all duration-300 bg-white border-blue-200">
        
        {/* Banner Header Modal */}
        <div className="p-5 flex justify-between items-center transition bg-blue-600 text-white">
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-xl text-lg font-bold shadow-md bg-blue-700 text-white">
              👤
            </span>
            <div>
              <h3 className="font-black text-base uppercase tracking-wider">
                {authTab === 'login' ? 'ĐĂNG NHẬP TÀI KHOẢN' : 'TẠO TÀI KHOẢN MỚI'}
              </h3>
              <p className="text-xs mt-0.5 text-blue-100">
                Theo dõi trạng thái đơn hàng & Quản lý mua hàng
              </p>
            </div>
          </div>
          <button 
            onClick={() => setIsAuthModalOpen(false)} 
            className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition bg-blue-700 hover:bg-slate-900 text-white"
          >
            ✕
          </button>
        </div>

        {/* Tab Chuyển Đổi Đăng Nhập / Đăng Ký */}
        <div className="flex border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-600">
          <button 
            type="button"
            onClick={() => { setAuthTab('login'); setAuthError(''); }} 
            className={`flex-1 py-2.5 transition border-b-2 uppercase tracking-wider ${
              authTab === 'login' 
                ? 'border-blue-600 text-blue-600 bg-white font-black' 
                : 'hover:text-blue-600'
            }`}
          >
            🔑 ĐĂNG NHẬP
          </button>
          <button 
            type="button"
            onClick={() => { setAuthTab('register'); setAuthError(''); }} 
            className={`flex-1 py-2.5 transition border-b-2 uppercase tracking-wider ${
              authTab === 'register' 
                ? 'border-blue-600 text-blue-600 bg-white font-black' 
                : 'hover:text-blue-600'
            }`}
          >
            📝 ĐĂNG KÝ MỚI
          </button>
        </div>

        {/* Form Nhập Liệu */}
        <form onSubmit={onSubmitForm} className="p-6 space-y-4 text-xs">
          {authError && (
            <div className="p-3 rounded-xl font-bold text-[11px] border bg-red-50 border-red-200 text-red-600">
              ⚠️ {authError}
            </div>
          )}

          {authTab === 'register' && (
            <div>
              <label className="block font-bold mb-1 text-slate-700">
                Họ và Tên *
              </label>
              <input 
                type="text" 
                required 
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="VD: Nguyễn Văn A" 
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-blue-600 text-slate-800 focus:outline-none font-semibold"
              />
            </div>
          )}

          <div>
            <label className="block font-bold mb-1 text-slate-700">
              Email hoặc Số điện thoại *
            </label>
            <input 
              type="text" 
              required 
              autoComplete="off"
              value={emailOrPhone}
              onChange={(e) => setEmailOrPhone(e.target.value)}
              placeholder="VD: email@gmail.com hoặc 0912345678" 
              className="w-full px-3.5 py-2.5 rounded-xl border focus:outline-none font-mono border-slate-300 focus:border-blue-600 text-slate-800"
            />
          </div>

          <div>
            <label className="block font-bold mb-1 text-slate-700">
              Mật khẩu *
            </label>
            <input 
              type="password" 
              required 
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu..." 
              className="w-full px-3.5 py-2.5 rounded-xl border focus:outline-none border-slate-300 focus:border-blue-600 text-slate-800"
            />
          </div>

          {authTab === 'register' && (
            <div>
              <label className="block font-bold mb-1 text-slate-700">
                Xác nhận mật khẩu *
              </label>
              <input 
                type="password" 
                required 
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••" 
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-blue-600 text-slate-800 focus:outline-none"
              />
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full font-black py-3 rounded-xl uppercase tracking-wider text-xs shadow-lg transition disabled:opacity-50 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/30"
          >
            <span>{authTab === 'login' ? '🔑' : '📝'}</span>
            <span>
              {loading 
                ? 'ĐANG XỬ LÝ...' 
                : (authTab === 'login' ? 'ĐĂNG NHẬP' : 'TẠO TÀI KHOẢN')}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}