import React from 'react';

export default function ProductCard({ bike, addToCart, onDeposit, productCategory, onViewDetail }) {
  // Kiểm tra nếu sản phẩm thuộc loại Xe máy hay Phụ tùng/Phụ kiện
  const isMotorbike = bike?.category === 'XE MÁY' || (!bike?.category && (!productCategory || productCategory === 'XE MÁY'));


  return (
    <div 
      onClick={() => onViewDetail && onViewDetail(bike)}
      className="bg-white rounded-xl border border-slate-200 p-3.5 hover:shadow-xl hover:border-slate-300 transition duration-300 flex flex-col justify-between group cursor-pointer relative overflow-hidden"
    >
      {/* Badge Thương Hiệu / Danh Mục */}
      <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1">
        {bike.brand && (
          <span className="bg-slate-900/80 backdrop-blur-sm text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
            {bike.brand}
          </span>
        )}
      </div>

      {/* Khối Ảnh */}
      <div className="h-44 bg-slate-50/80 rounded-lg overflow-hidden flex items-center justify-center p-3 mb-3 group-hover:bg-slate-100/80 transition">
        <img 
          src={bike.img} 
          alt={bike.name} 
          className="max-h-full object-contain group-hover:scale-105 transition duration-300 drop-shadow-sm" 
        />
      </div>
      
      {/* Khối Thông Tin */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold text-slate-900 group-hover:text-red-600 transition line-clamp-2 min-h-[32px] leading-snug">
          {bike.name}
        </h3>
        
        <div className="flex items-baseline justify-between border-t border-slate-100 pt-2">
          <span className="text-xs font-extrabold text-red-600 text-sm">{bike.price}</span>
          {bike.origin && (
            <span className="text-[10px] text-slate-400 font-medium truncate max-w-[90px]">
              {bike.origin}
            </span>
          )}
        </div>
        
        {isMotorbike ? (
          <button 
            onClick={(e) => {
              e.stopPropagation();
              if (onDeposit) onDeposit(bike);
            }}
            className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg text-[11px] font-bold transition uppercase tracking-wider flex items-center justify-center gap-1 shadow-sm active:scale-95"
          >
            <span>📝</span> Đặt cọc ngay
          </button>
        ) : (
          <button 
            onClick={(e) => {
              e.stopPropagation();
              if (addToCart) addToCart(bike);
            }}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-[11px] font-bold transition uppercase tracking-wider flex items-center justify-center gap-1 shadow-sm active:scale-95"
          >
            <span>🛒</span> Thêm vào giỏ
          </button>
        )}
      </div>
    </div>
  );
}