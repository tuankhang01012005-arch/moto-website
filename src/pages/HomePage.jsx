import React from 'react';
import { banners } from '../data/mockData';
import ProductCard from '../components/ProductCard';

export default function HomePage({ 
  currentSlide, 
  setCurrentSlide, 
  handleNavClick, 
  allProducts = [], 
  addToCart, 
  onDeposit, 
  onViewDetail 
}) {
  // Lấy ra danh sách xe máy nổi bật (tối đa 4 sản phẩm)
  const featuredBikes = allProducts
    .filter((p) => p.category === 'XE MÁY' || (!p.category && p.price?.includes('000,000')))
    .slice(0, 4);

  // Lấy ra danh sách phụ tùng nổi bật (tối đa 4 sản phẩm)
  const featuredParts = allProducts
    .filter((p) => p.category !== 'XE MÁY')
    .slice(0, 4);

  return (
    <div className="bg-slate-100 min-h-screen text-slate-900">
      
      {/* 🌟 1. HERO SLIDER BANNER (ẢNH THUẦN TÚY ĐƠN GIẢN) */}
      <section className="relative bg-slate-950 overflow-hidden">
        <div className="max-w-7xl mx-auto relative h-[280px] sm:h-[380px] md:h-[450px]">
          {/* Banner Image */}
          <img 
            src={banners[currentSlide]?.img} 
            alt="Hero Banner Khang Moto" 
            className="w-full h-full object-cover transition-all duration-500 cursor-pointer"
            onClick={() => handleNavClick('PRODUCTS')} 
          />

          {/* Nút Chuyển Slide Trái / Phải */}
          <button 
            onClick={() => setCurrentSlide(currentSlide === 0 ? banners.length - 1 : currentSlide - 1)} 
            className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-slate-900/60 hover:bg-red-600 text-white rounded-full flex items-center justify-center transition border border-slate-700/80 shadow-lg text-base"
            title="Slide trước"
          >
            ❮
          </button>
          <button 
            onClick={() => setCurrentSlide(currentSlide === banners.length - 1 ? 0 : currentSlide + 1)} 
            className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-slate-900/60 hover:bg-red-600 text-white rounded-full flex items-center justify-center transition border border-slate-700/80 shadow-lg text-base"
            title="Slide tiếp theo"
          >
            ❯
          </button>

          {/* Chấm Chỉ Số Slide */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
            {banners.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentSlide(idx)}
                className={`h-2 rounded-full transition-all ${currentSlide === idx ? 'w-8 bg-amber-400' : 'w-2 bg-white/50'}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 🛡️ 2. THANH 4 TRỤ CỘT CAM KẾT CHẤT LƯỢNG */}
      <section className="bg-white border-b border-slate-200 shadow-sm py-6">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex items-center gap-3.5 p-3 rounded-xl hover:bg-slate-50 transition">
            <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center text-xl font-bold shrink-0">
              🛡️
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-900 uppercase">CHÍNH HÃNG 100%</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Giấy tờ & Hải quan chính ngạch</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-3 rounded-xl hover:bg-slate-50 transition">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center text-xl font-bold shrink-0">
              💳
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-900 uppercase">ĐẶT CỌC ONLINE</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Giữ xe hot tại Showroom</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-3 rounded-xl hover:bg-slate-50 transition">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-xl font-bold shrink-0">
              🚚
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-900 uppercase">GIAO COD TOÀN QUỐC</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Kiểm tra phụ tùng trước khi trả tiền</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-3 rounded-xl hover:bg-slate-50 transition">
            <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center text-xl font-bold shrink-0">
              🔧
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-900 uppercase">BẢO HÀNH 3 NĂM</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">30.000 KM bảo dưỡng tận tâm</p>
            </div>
          </div>
        </div>
      </section>

      {/* 🏍️ 3. DÃY MÔTÔ & XE MÁY NỔI BẬT */}
      <main className="max-w-7xl mx-auto px-4 py-10 space-y-12">
        
        {/* XE MÁY NỔI BẬT SECTION */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-300 pb-3">
            <div>
              <span className="text-[10px] font-black text-red-600 tracking-widest uppercase block mb-0.5">HOT MODELS 2026</span>
              <h3 className="text-xl font-black text-slate-900 uppercase tracking-wide flex items-center gap-2">
                <span>🏍️</span> XE MÁY & MÔTÔ NỔI BẬT
              </h3>
            </div>
            <button 
              onClick={() => handleNavClick('PRODUCTS')}
              className="text-xs font-extrabold text-sky-600 hover:text-sky-700 flex items-center gap-1 group"
            >
              <span>Xem Tất Cả Xe Máy</span>
              <span className="group-hover:translate-x-1 transition-transform">›</span>
            </button>
          </div>

          {featuredBikes.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredBikes.map((bike) => (
                <ProductCard 
                  key={bike.id || bike.sku}
                  bike={bike}
                  addToCart={addToCart}
                  onDeposit={onDeposit}
                  onViewDetail={onViewDetail}
                  productCategory="XE MÁY"
                />
              ))}
            </div>
          ) : (
            <p className="text-center py-8 text-slate-400 italic">Đang cập nhật danh sách xe hot...</p>
          )}
        </section>

        {/* 🛠️ 4. PHỤ TÙNG & PHỤ KIỆN BÁN CHẠY */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-300 pb-3">
            <div>
              <span className="text-[10px] font-black text-amber-600 tracking-widest uppercase block mb-0.5">CHÍNH HÃNG ZIN 100%</span>
              <h3 className="text-xl font-black text-slate-900 uppercase tracking-wide flex items-center gap-2">
                <span>🛠️</span> PHỤ TÙNG & PHỤ KIỆN BÁN CHẠY
              </h3>
            </div>
            <button 
              onClick={() => handleNavClick('PARTS')}
              className="text-xs font-extrabold text-sky-600 hover:text-sky-700 flex items-center gap-1 group"
            >
              <span>Xem Tất Cả Phụ Tùng</span>
              <span className="group-hover:translate-x-1 transition-transform">›</span>
            </button>
          </div>

          {featuredParts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredParts.map((part) => (
                <ProductCard 
                  key={part.id || part.sku}
                  bike={part}
                  addToCart={addToCart}
                  onDeposit={onDeposit}
                  onViewDetail={onViewDetail}
                  productCategory="PHỤ TÙNG"
                />
              ))}
            </div>
          ) : (
            <p className="text-center py-8 text-slate-400 italic">Đang cập nhật phụ tùng bán chạy...</p>
          )}
        </section>

        {/* 🏆 5. THƯƠNG HIỆU ĐỐI TÁC HÀNG ĐẦU */}
        <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-center">
          <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">
            ĐỐI TÁC THƯƠNG HIỆU HÀNG ĐẦU THẾ GIỚI
          </h4>
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 opacity-70">
            {['HONDA', 'YAMAHA', 'VESPA', 'KAWASAKI', 'DUCATI', 'BREMBO', 'AKRAPOVIC', 'K&N', 'D.I.D'].map((b, i) => (
              <span key={i} className="font-black font-mono text-sm md:text-base tracking-widest text-slate-800 hover:opacity-100 hover:text-red-600 transition cursor-pointer">
                {b}
              </span>
            ))}
          </div>
        </section>

        {/* 📍 6. BANNER HỆ THỐNG SHOWROOM KHANG MOTO */}
        <section className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-3xl p-8 md:p-12 shadow-2xl border border-slate-700 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-xl text-center md:text-left">
            <span className="bg-red-600 text-white text-[10px] font-black uppercase px-3 py-1 rounded-full tracking-wider inline-block">
              HỆ THỐNG 3 SHOWROOM LỚN
            </span>
            <h3 className="text-2xl md:text-3xl font-black uppercase tracking-tight leading-tight">
              Hệ Thống Cửa Hàng & Trung Tâm Bảo Hành Khang Moto
            </h3>
            <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
              Hãy ghé thăm Showroom Khang Moto trực tiếp để trải nghiệm lái thử các dòng xe môtô phân khối lớn và nhận tư vấn độ phụ tùng chuẩn zin từ chuyên gia!
            </p>
            <div className="flex flex-wrap justify-center md:justify-start gap-4 text-xs font-bold text-amber-400">
              <span>📍 TP. Cần Thơ</span>
              <span>📍 TP. Hồ Chí Minh</span>
              <span>📍 Thủ Đô Hà Nội</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <button 
              onClick={() => handleNavClick('ABOUT')}
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-black px-6 py-3.5 rounded-2xl text-xs uppercase tracking-wider transition shadow-xl text-center"
            >
              📍 Xem Hệ Thống Showroom
            </button>
            <button 
              onClick={() => handleNavClick('PRODUCTS')}
              className="bg-slate-800 hover:bg-slate-700 text-white border border-slate-600 font-bold px-6 py-3.5 rounded-2xl text-xs uppercase tracking-wider transition text-center"
            >
              🏍️ Đặt Cọc Giữ Xe Trực Tuyến
            </button>
          </div>
        </section>

      </main>
    </div>
  );
}