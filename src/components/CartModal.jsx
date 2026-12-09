import React from 'react';

export default function CartModal({ isOpen, onClose, cart, updateQuantity, removeFromCart, clearCart, onProceedToCheckout }) {
  if (!isOpen) return null;

  // Hàm chuyển chuỗi "82,500,000 đ" thành số 82500000 để tính toán
  const parsePrice = (priceStr) => {
    return parseInt(priceStr.replace(/[^\d]/g, ''), 10) || 0;
  };

  // Tính tổng tiền toàn bộ giỏ hàng
  const totalPrice = cart.reduce((total, item) => {
    return total + parsePrice(item.price) * item.quantity;
  }, 0);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex justify-end">
      <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300">
        
        {/* Header Giỏ Hàng */}
        <div className="p-4 bg-slate-900 text-white flex justify-between items-center border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="text-xl">🛒</span>
            <h2 className="font-black text-sm uppercase tracking-wide">GIỎ HÀNG CỦA BẠN</h2>
            <span className="bg-blue-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
              {cart.reduce((sum, item) => sum + item.quantity, 0)}
            </span>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-red-600 text-slate-300 hover:text-white flex items-center justify-center font-bold text-sm transition"
          >
            ✕
          </button>
        </div>

        {/* Danh Sách Sản Phẩm */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center py-16 text-slate-400 space-y-3">
              <span className="text-5xl block">🛒</span>
              <p className="text-xs font-bold">Giỏ hàng của bạn đang trống!</p>
            </div>
          ) : (
            cart.map((item) => {
              const itemSubtotal = parsePrice(item.price) * item.quantity;
              return (
                <div key={item.name} className="flex gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 relative group">
                  <img src={item.img} alt={item.name} className="w-16 h-16 object-contain bg-white rounded-lg p-1 border" />
                  
                  <div className="flex-1 text-xs">
                    <h4 className="font-bold text-slate-900 line-clamp-1">{item.name}</h4>
                    <p className="text-red-600 font-bold mt-0.5">{item.price}</p>
                    
                    {/* Bộ điều chỉnh số lượng */}
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex items-center border border-slate-300 rounded-lg bg-white overflow-hidden">
                        <button 
                          onClick={() => updateQuantity(item.name, item.quantity - 1)}
                          className="px-2 py-0.5 text-slate-600 hover:bg-slate-100 font-bold"
                        >
                          -
                        </button>
                        <span className="px-2.5 py-0.5 font-bold text-slate-800 text-[11px] min-w-[24px] text-center">
                          {item.quantity}
                        </span>
                        <button 
                          onClick={() => updateQuantity(item.name, item.quantity + 1)}
                          className="px-2 py-0.5 text-slate-600 hover:bg-slate-100 font-bold"
                        >
                          +
                        </button>
                      </div>

                      <span className="text-[10px] text-slate-500 font-medium">
                        = <b className="text-slate-800">{itemSubtotal.toLocaleString('vi-VN')} đ</b>
                      </span>
                    </div>
                  </div>

                  {/* Nút Xóa */}
                  <button 
                    onClick={() => removeFromCart(item.name)}
                    className="text-slate-400 hover:text-red-600 text-sm font-bold p-1 self-start transition"
                    title="Xóa sản phẩm"
                  >
                    🗑️
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Tính Tiền */}
        {cart.length > 0 && (
          <div className="p-4 bg-slate-50 border-t border-slate-200 space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-bold">TỔNG CỘNG:</span>
              <span className="text-lg font-black text-red-600">
                {totalPrice.toLocaleString('vi-VN')} đ
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <button 
                onClick={clearCart}
                className="py-2.5 px-3 border border-slate-300 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition uppercase"
              >
                Xóa tất cả
              </button>
              <button
                onClick={() => {
                  onClose();
                  if (onProceedToCheckout) onProceedToCheckout();
                }}
                disabled={cart.length === 0}
                className="w-full bg-red-600 hover:bg-red-700 disabled:bg-slate-300 text-white font-bold py-3 rounded-xl uppercase text-xs transition shadow-lg shadow-red-500/20"
              >
                Tiến Hành Thanh Toán COD
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}