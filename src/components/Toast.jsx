import React, { useState, useEffect } from 'react';

export default function Toast() {
  const [toast, setToast] = useState({ message: '', type: 'success', visible: false });

  useEffect(() => {
    let timer;
    const handleToast = (e) => {
      const { message, type } = e.detail || {};
      if (!message) return;
      setToast({ message, type: type || 'success', visible: true });

      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        setToast((prev) => ({ ...prev, visible: false }));
      }, 3200);
    };

    window.addEventListener('app-toast', handleToast);
    return () => {
      window.removeEventListener('app-toast', handleToast);
      if (timer) clearTimeout(timer);
    };
  }, []);

  if (!toast.visible || !toast.message) return null;

  const bgStyles = toast.type === 'error'
    ? 'bg-slate-900 border-red-500/60 text-red-200 shadow-red-900/30'
    : toast.type === 'warning'
    ? 'bg-slate-900 border-amber-500/60 text-amber-200 shadow-amber-900/30'
    : 'bg-slate-900 border-emerald-500/60 text-emerald-200 shadow-emerald-900/30';

  return (
    <div 
      className={`fixed top-5 right-5 z-[99999] flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl border backdrop-blur-md transition-all duration-300 transform translate-y-0 ${bgStyles}`}
      style={{ animation: 'slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1)' }}
    >
      <span className="text-xl leading-none">
        {toast.type === 'error' ? '❌' : toast.type === 'warning' ? '⚠️' : '✅'}
      </span>
      <span className="text-sm font-medium tracking-wide leading-snug">{toast.message}</span>
      <button 
        onClick={() => setToast(prev => ({ ...prev, visible: false }))}
        className="ml-3 text-gray-400 hover:text-white text-xl font-bold transition-colors leading-none"
      >
        &times;
      </button>
    </div>
  );
}
