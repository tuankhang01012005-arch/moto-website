import React from 'react';

export default function ConfirmModal({ 
  isOpen, 
  title = "Xác nhận thao tác", 
  message = "Bạn có chắc chắn muốn thực hiện thao tác này không?", 
  confirmText = "Xác nhận", 
  cancelText = "Hủy bỏ", 
  confirmColor = "red", // 'red' | 'blue' | 'amber'
  onConfirm, 
  onCancel 
}) {
  if (!isOpen) return null;

  const btnBg = confirmColor === 'blue'
    ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/20'
    : confirmColor === 'amber'
    ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-500/20'
    : 'bg-red-600 hover:bg-red-700 shadow-red-500/20';

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[999999] flex items-center justify-center p-4 transition-all">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-md w-full p-6 shadow-2xl transform scale-100 transition-all text-slate-100">
        
        {/* Header Icon */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-2xl flex-shrink-0">
            ⚠️
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-100">{title}</h3>
            <p className="text-xs text-slate-400">Vui lòng xác nhận trước khi tiếp tục</p>
          </div>
        </div>

        {/* Nội dung thông báo */}
        <div className="mb-6 bg-slate-800/60 rounded-xl p-4 border border-slate-700/50">
          <p className="text-sm text-slate-200 leading-relaxed font-medium">
            {message}
          </p>
        </div>

        {/* Nút bấm */}
        <div className="flex justify-end items-center gap-3">
          <button
            onClick={onCancel}
            type="button"
            className="px-4 py-2.5 rounded-xl border border-slate-600 text-slate-300 hover:bg-slate-800 text-sm font-semibold transition"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            type="button"
            className={`px-5 py-2.5 rounded-xl text-white text-sm font-semibold shadow-lg transition ${btnBg}`}
          >
            {confirmText}
          </button>
        </div>

      </div>
    </div>
  );
}
