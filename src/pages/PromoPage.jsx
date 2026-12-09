import React from 'react';
import promo1Img from '../assets/1.png';
import promo2Img from '../assets/2.png';
import promo4Img from '../assets/4.png';

export default function PromoPage({ handleNavClick }) {
  const promoList = [
    {
      id: 1,
      title: '🎁 Tặng Voucher 2.000.000 đ Khi Đặt Cọc Môtô Tháng 8',
      code: 'KHANGMOTO2026',
      date: 'Áp dụng đến 31/08/2026',
      badge: 'HOT NHẤT',
      img: promo1Img,
      desc: 'Tặng ngay phiếu quà tặng giảm trực tiếp 2.000.000 đ vào giá xe khi quý khách thực hiện đặt cọc trực tuyến xe môtô Honda, Yamaha, Vespa.'
    },
    {
      id: 2,
      title: '🛠️ Giảm 20% Gói Bảo Dưỡng Nồi & Thay Nhớt Xe Ga',
      code: 'BAODUONG20',
      date: 'Áp dụng Thứ 2 hàng tuần',
      badge: 'ƯU ĐÃI TUẦN',
      img: promo2Img,
      desc: 'Giảm giá 20% chi phí công dịch vụ bảo dưỡng bộ nồi tay ga và vệ sinh kim phun xăng điện tử FI trực tiếp tại Showroom Khang Moto.'
    },
    {
      id: 3,
      title: '🪖 Tặng Nón Bảo Hiểm 3/4 Khang Moto Cao Cấp',
      code: 'GIFTHELMET',
      date: 'Số lượng có hạn',
      badge: 'QUÀ TẶNG',
      img: promo4Img,
      desc: 'Quý khách mua xe có giá trị trên 30.000.000 đ được tặng kèm 01 mũ bảo hiểm 3/4 chính hãng chuẩn DOT cao cấp.'
    },
    {
      id: 4,
      title: '⚡ Giảm 15% Phụ Tùng Zin Chính Hãng K&N, Brembo',
      code: 'PARTS15',
      date: 'Áp dụng cho đơn hàng COD',
      badge: 'PHỤ TÙNG',
      img: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=600&q=80',
      desc: 'Ưu đãi giảm 15% cho tất cả đơn hàng mua lẻ lọc dầu K&N, má phanh Brembo và bugi Iridium chính hãng.'
    }
  ];

  return (
    <div className="bg-slate-100 pb-16 min-h-screen">

      {/* BREADCRUMB */}
      <div className="bg-slate-200/60 border-b border-slate-200 py-2.5 px-4 text-xs text-slate-600">
        <div className="max-w-7xl mx-auto flex items-center gap-2">
          <span className="hover:text-blue-600 cursor-pointer font-medium" onClick={() => handleNavClick('HOME')}>Trang chủ</span>
          <span>›</span>
          <span className="font-bold text-slate-900">Khuyến mãi & Ưu đãi</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pt-6 space-y-6">

        {/* BANNER TIÊU ĐỀ */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="relative border-b-2 border-slate-900 pb-2">
              <h1 className="text-xl font-black text-slate-900 uppercase tracking-wide flex items-center gap-2">
                <span>🎁</span> CHƯƠNG TRÌNH KHUYẾN MÃI & ƯU ĐÃI NỔI BẬT
              </h1>
              <div className="absolute bottom-[-2px] left-0 w-16 h-[2px] bg-amber-500"></div>
            </div>
            <p className="text-xs text-slate-600 mt-2">
              Tổng hợp các mã giảm giá, voucher quà tặng và chương trình khuyến mãi mua xe & phụ tùng mới nhất tại Khang Moto
            </p>
          </div>

          <button
            onClick={() => handleNavClick('PRODUCTS')}
            className="bg-red-600 hover:bg-red-700 text-white font-black text-xs uppercase px-5 py-2.5 rounded-xl transition shadow"
          >
            🛒 Mua Xe Ngay
          </button>
        </div>

        {/* DANH SÁCH 4 THẺ KHUYẾN MÃI */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {promoList.map((promo) => (
            <div key={promo.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col sm:flex-row hover:shadow-md transition">
              <div className="sm:w-2/5 h-48 sm:h-auto relative overflow-hidden bg-slate-900">
                <img src={promo.img} alt={promo.title} className="w-full h-full object-cover" />
                <span className="absolute top-3 left-3 bg-red-600 text-white font-black text-[10px] uppercase px-2.5 py-0.5 rounded shadow">
                  {promo.badge}
                </span>
              </div>
              <div className="p-5 sm:w-3/5 flex flex-col justify-between space-y-3">
                <div className="space-y-2">
                  <h3 className="font-black text-slate-900 text-sm leading-snug">
                    {promo.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {promo.desc}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 text-[11px]">{promo.date}</span>
                    <span className="font-mono font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded border border-amber-300">
                      MÃ: {promo.code}
                    </span>
                  </div>
                  <button
                    onClick={() => handleNavClick('PRODUCTS')}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2 rounded-lg transition text-center"
                  >
                    Sử Dụng Mã Ngay
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>



      </div>
    </div>
  );
}
