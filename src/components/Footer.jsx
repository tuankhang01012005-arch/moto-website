import React from 'react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-white pt-10 pb-6 border-t-4 border-blue-600">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8 mb-8 text-xs">
        <div className="space-y-2.5">
          <h4 className="font-black text-xs uppercase text-white bg-blue-600 px-3 py-1.5 rounded inline-block">CÔNG TY KHANG MOTO</h4>
          <p className="text-slate-300">📍 102 Nguyễn Trãi, Phường 3, Quận 5, TP.HCM</p>
          <p className="text-slate-300">📞 Hotline: 1800 1102 (Miễn phí tiền cước)</p>
          <p className="text-slate-300">⏰ Giờ làm việc: 08:00 - 18:00 hàng ngày</p>
        </div>
        <div className="space-y-2">
          <h4 className="font-black text-sm uppercase text-sky-400">CHÍNH SÁCH BÁN HÀNG</h4>
          <p className="text-slate-300">✓ Đặt cọc giữ xe môtô chính hãng 100%</p>
          <p className="text-slate-300">✓ Giao phụ tùng thanh toán COD tận nhà</p>
          <p className="text-slate-300">✓ Bảo hành 3 năm hoặc 30.000 km</p>
        </div>
        <div className="space-y-2">
          <h4 className="font-black text-sm uppercase text-sky-400">HỖ TRỢ KHÁCH HÀNG</h4>
          <p className="text-slate-300">✓ Tư vấn trả góp lãi suất ưu đãi</p>
          <p className="text-slate-300">✓ Cứu hộ xe môtô 24/7 khẩn cấp</p>
          <p className="text-slate-300">✓ Kiểm định xe máy cũ minh bạch</p>
        </div>
      </div>
      <div className="border-t border-slate-800 pt-4 text-center text-[11px] text-slate-400">
        © 2026 Khang Moto. Hệ thống phân phối môtô & phụ tùng chính hãng Việt Nam.
      </div>
    </footer>
  );
}