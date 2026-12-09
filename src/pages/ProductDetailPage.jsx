import React, { useState } from 'react';
import ProductCard from '../components/ProductCard';

export default function ProductDetailPage({ product, handleNavClick, onDeposit, addToCart, onViewDetail, allProducts = [] }) {
  const [activeTab, setActiveTab] = useState('SPECS'); // Mặc định mở Thông Số Kỹ Thuật

  if (!product) return null;

  const isMotorbike = product.category === 'XE MÁY' || (!product.category && product.price?.includes('000,000'));

  // Lấy các sản phẩm liên quan cùng danh mục
  const relatedProducts = (allProducts || []).filter(
    (p) => p.name !== product.name && (p.category === product.category || (!p.category && isMotorbike))
  ).slice(0, 4);

  return (
    <div className="bg-slate-100 min-h-screen pb-16">
      
      {/* 📌 BREADCRUMB */}
      <div className="bg-slate-200/80 py-3 px-4 md:px-16 text-slate-600 text-xs flex items-center gap-2 mb-6 border-b border-slate-300">
        <button 
          onClick={() => handleNavClick('HOME')} 
          className="hover:text-red-600 font-medium transition"
        >
          Trang chủ
        </button>
        <span>›</span>
        <button 
          onClick={() => handleNavClick('PRODUCTS')} 
          className="hover:text-red-600 font-medium transition"
        >
          {product.category || 'Sản phẩm'}
        </button>
        <span>›</span>
        <span className="text-slate-900 font-bold truncate max-w-md">{product.name}</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 space-y-8">
        
        {/* 📌 KHỐI CHI TIẾT SẢN PHẨM HÀNG ĐẦU (GRID 2 CỘT) */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* CỘT TRÁI: KHỐI ẢNH (5 CỘT) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="border border-slate-200 rounded-xl p-6 bg-slate-50 flex items-center justify-center min-h-[340px] relative overflow-hidden group">
              <img 
                src={product.img} 
                alt={product.name} 
                className="max-h-80 object-contain drop-shadow-md group-hover:scale-105 transition duration-300" 
              />
              {product.brand && (
                <span className="absolute top-3 left-3 bg-slate-900 text-amber-400 font-bold text-xs px-3 py-1 rounded-full shadow">
                  {product.brand}
                </span>
              )}
            </div>
          </div>

          {/* CỘT PHẢI: KHỐI THÔNG TIN SẢN PHẨM (7 CỘT) */}
          <div className="lg:col-span-7 space-y-5">
            
            {/* Tiêu đề & Mã SKU */}
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[11px] font-extrabold bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-md">
                  {product.category || 'MÔTÔ & PHỤ TÙNG'}
                </span>
                {product.sku && (
                  <span className="text-xs text-slate-500 font-mono">
                    Mã OEM/SKU: <strong className="text-slate-800">{product.sku}</strong>
                  </span>
                )}
              </div>

              <h1 className="text-2xl md:text-3xl font-black text-slate-900 leading-snug">
                {product.name}
              </h1>
            </div>

            {/* Khối Giá & Tình trạng */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Giá bán niêm yết</p>
                <p className="text-2xl md:text-3xl font-black text-red-600">{product.price}</p>
              </div>
              <div className="text-right space-y-1">
                <span className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Sẵn hàng tại Showroom
                </span>
                {product.warranty && (
                  <p className="text-xs text-slate-500">🛡️ Bảo hành: <strong>{product.warranty}</strong></p>
                )}
              </div>
            </div>

            {/* Mô tả ngắn */}
            <p className="text-xs text-slate-600 leading-relaxed">
              {product.description || 'Sản phẩm môtô & phụ tùng chính hãng cao cấp được phân phối chính thức, kiểm định chất lượng nghiêm ngặt trước khi bàn giao tới tay khách hàng.'}
            </p>

            {/* BẢNG TẮM TẮT THÔNG TIN CHÍNH */}
            <div className="grid grid-cols-2 sm:grid-cols-2 gap-3 text-xs bg-white border border-slate-100 p-3 rounded-lg">
              {product.origin && (
                <div>
                  <span className="text-slate-400 block">Xuất xứ:</span>
                  <strong className="text-slate-800">{product.origin}</strong>
                </div>
              )}
              {product.brand && (
                <div>
                  <span className="text-slate-400 block">Thương hiệu:</span>
                  <strong className="text-slate-800">{product.brand}</strong>
                </div>
              )}
            </div>

            {/* Nút Hành Động Đặt Cọc / Thêm Giỏ Hàng */}
            <div className="pt-2">
              {isMotorbike ? (
                <button
                  onClick={() => onDeposit && onDeposit(product)}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-extrabold py-3.5 rounded-xl shadow-lg uppercase transition tracking-wider text-sm flex items-center justify-center gap-2 active:scale-[0.99]"
                >
                  <span>📝</span> Đặt Cọc Giữ Xe Ngay (Nhận Ưu Đãi)
                </button>
              ) : (
                <button
                  onClick={() => addToCart && addToCart(product)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3.5 rounded-xl shadow-lg uppercase transition tracking-wider text-sm flex items-center justify-center gap-2 active:scale-[0.99]"
                >
                  <span>🛒</span> Thêm Vào Giỏ Hàng Ngay
                </button>
              )}
            </div>

          </div>

        </div>

        {/* 📌 KHỐI TABS THÔNG TIN CHI TIẾT (SPECS / DESCRIPTION / WARRANTY) */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          
          {/* Thanh tiêu đề Tab */}
          <div className="flex border-b border-slate-200 bg-slate-50 overflow-x-auto">
            <button
              onClick={() => setActiveTab('SPECS')}
              className={`py-3.5 px-6 font-black text-xs uppercase tracking-wide transition border-b-2 shrink-0 flex items-center gap-2 ${
                activeTab === 'SPECS'
                  ? 'border-red-600 text-red-600 bg-white'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>⚙️</span> Thông Số Kỹ Thuật
            </button>

            <button
              onClick={() => setActiveTab('DESCRIPTION')}
              className={`py-3.5 px-6 font-black text-xs uppercase tracking-wide transition border-b-2 shrink-0 flex items-center gap-2 ${
                activeTab === 'DESCRIPTION'
                  ? 'border-red-600 text-red-600 bg-white'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>📜</span> Mô Tả Chi Tiết
            </button>

            <button
              onClick={() => setActiveTab('WARRANTY')}
              className={`py-3.5 px-6 font-black text-xs uppercase tracking-wide transition border-b-2 shrink-0 flex items-center gap-2 ${
                activeTab === 'WARRANTY'
                  ? 'border-red-600 text-red-600 bg-white'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>🛡️</span> Chính Sách Bảo Hành
            </button>
          </div>

          {/* NỘI DUNG CỦA TỪNG TAB */}
          <div className="p-6">
            
            {/* TAB 1: THÔNG SỐ KỸ THUẬT CHI TIẾT */}
            {activeTab === 'SPECS' && (
              <div className="space-y-4 max-w-3xl">
                <h3 className="font-bold text-slate-900 text-sm tracking-wide uppercase">
                  ⚙️ BẢNG THÔNG SỐ KỸ THUẬT SẢN PHẨM
                </h3>

                {product.specs && Object.keys(product.specs).length > 0 ? (
                  <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-200 text-xs">
                    {Object.entries(product.specs).map(([key, val], idx) => (
                      <div key={idx} className={`grid grid-cols-3 p-3 ${idx % 2 === 0 ? 'bg-slate-50' : 'bg-white'}`}>
                        <span className="font-bold text-slate-700">{key}</span>
                        <span className="col-span-2 font-medium text-slate-900">{val}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">Chưa có bảng thông số chi tiết cho sản phẩm này.</p>
                )}
              </div>
            )}

            {/* TAB 3: MÔ TẢ CHI TIẾT */}
            {activeTab === 'DESCRIPTION' && (
              <div className="space-y-4 text-xs text-slate-700 leading-relaxed max-w-4xl">
                <h3 className="font-bold text-slate-900 text-sm tracking-wide uppercase">
                  📜 GIỚI THIỆU & ĐÁNH GIÁ CHI TIẾT
                </h3>
                <p>
                  {product.description || 'Sản phẩm chất lượng cao được thiết kế nhằm đem lại trải nghiệm tối ưu cho người đam mê môtô phân khối lớn.'}
                </p>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                  <h4 className="font-bold text-slate-900">✨ Ưu điểm vượt trội:</h4>
                  <ul className="list-disc list-inside space-y-1 text-slate-600">
                    <li>Được sản xuất theo tiêu chuẩn quản lý chất lượng khắt khe nhất.</li>
                    <li>Sử dụng nguyên vật liệu cao cấp gia tăng độ bền và chịu nhiệt cực tốt.</li>
                    <li>Dễ dàng kiểm tra và thay thế bảo dưỡng định kỳ tại mọi Showroom.</li>
                  </ul>
                </div>
              </div>
            )}

            {/* TAB 4: CHÍNH SÁCH BẢO HÀNH */}
            {activeTab === 'WARRANTY' && (
              <div className="space-y-4 text-xs text-slate-700 leading-relaxed max-w-3xl">
                <h3 className="font-bold text-slate-900 text-sm tracking-wide uppercase">
                  🛡️ CAM KẾT VÀ CHÍNH SÁCH BẢO HÀNH CHÍNH HÃNG
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 border border-slate-200 rounded-xl bg-slate-50 space-y-2">
                    <span className="text-2xl block">🏅</span>
                    <h4 className="font-bold text-slate-900">Cam Kết Chính Hãng 100%</h4>
                    <p className="text-slate-600">Hoàn tiền 200% nếu phát hiện sản phẩm giả mạo hoặc kém chất lượng.</p>
                  </div>
                  <div className="p-4 border border-slate-200 rounded-xl bg-slate-50 space-y-2">
                    <span className="text-2xl block">🔄</span>
                    <h4 className="font-bold text-slate-900">Đổi Trả 7 Ngày Dễ Dàng</h4>
                    <p className="text-slate-600">Hỗ trợ đổi trả miễn phí trong 7 ngày nếu lỗi do nhà sản xuất.</p>
                  </div>
                </div>
              </div>
            )}

          </div>

        </div>

        {/* 📌 KHỐI SẢN PHẨM TƯƠNG TỰ (RELATED PRODUCTS) */}
        {relatedProducts.length > 0 && (
          <div className="space-y-4">
            <div className="relative border-b-2 border-slate-900 pb-2 flex justify-between items-center">
              <h2 className="text-base font-black text-slate-900 uppercase tracking-wide flex items-center gap-2">
                <span>🔥</span> SẢN PHẨM CÙNG DANH MỤC
              </h2>
              <div className="absolute bottom-[-2px] left-0 w-16 h-[2px] bg-amber-500"></div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {relatedProducts.map((p, idx) => (
                <ProductCard 
                  key={idx} 
                  bike={p} 
                  addToCart={addToCart} 
                  onDeposit={onDeposit}
                  onViewDetail={onViewDetail}
                />
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}