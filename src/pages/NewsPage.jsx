import React from 'react';
import anhCuaHangImg from '../assets/anhcuahang.png';

export default function NewsPage({ handleNavClick }) {
  return (
    <div className="bg-slate-100 pb-16 min-h-screen">
      
      {/* BREADCRUMB THANH ĐIỀU HƯỚNG */}
      <div className="bg-slate-200/60 border-b border-slate-200 py-2.5 px-4 text-xs text-slate-600">
        <div className="max-w-7xl mx-auto flex items-center gap-2">
          <span className="hover:text-blue-600 cursor-pointer font-medium" onClick={() => handleNavClick('HOME')}>Trang chủ</span>
          <span>›</span>
          <span className="font-bold text-slate-900">Tin tức & Sự kiện</span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 pt-6 space-y-6">
        
        {/* KHỐI BÀI VIẾT NỔI BẬT ĐƠN GIẢN */}
        <article className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-sm space-y-5">
          
          {/* THÔNG TIN BÀI VIẾT */}
          <div className="space-y-3">
            <span className="bg-red-50 text-red-600 border border-red-200 text-[11px] font-black uppercase px-3 py-1 rounded-full inline-block">
              📰 NỔI BẬT THÁNG 8/2026
            </span>

            <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
              🏍️ Khang Moto Ra Mắt Hệ Thống Đặt Cọc Môtô & Phụ Tùng Trực Tuyến 2026
            </h1>

            <div className="flex items-center gap-4 text-xs text-slate-500 border-b border-slate-100 pb-3">
              <span>📅 Ngày đăng: 15/08/2026</span>
              <span>•</span>
              <span>✍️ Tác giả: Ban Biên Tập Khang Moto</span>
            </div>
          </div>

          {/* HÌNH ẢNH MINH HỌA BÀI VIẾT */}
          <div className="rounded-xl overflow-hidden shadow border border-slate-200">
            <img 
              src={anhCuaHangImg} 
              alt="Khang Moto News" 
              className="w-full h-72 sm:h-96 object-cover"
            />
          </div>

          {/* NỘI DUNG BÀI VIẾT ĐƠN GIẢN */}
          <div className="space-y-4 text-sm text-slate-700 leading-relaxed pt-2">
            <p className="font-semibold text-slate-900">
              Nhằm nâng cao chất lượng dịch vụ và mang đến sự thuận tiện tối đa cho khách hàng yêu xe máy & môtô trên toàn quốc, Khang Moto chính thức nâng cấp nền tảng Thương mại điện tử với nhiều tính năng vượt trội.
            </p>

            <h3 className="font-bold text-slate-900 text-base">1. Đặt cọc xe trực tuyến nhanh chóng & an toàn</h3>
            <p>
              Khách hàng có thể dễ dàng tham khảo toàn bộ bảng giá niêm yết xe môtô phân khối lớn, xe tay ga Honda, Yamaha, Vespa, Suzuki chính hãng và tiến hành đặt cọc xe trực tiếp từ website. Mọi phiếu đặt cọc đều được xác nhận tự động và lưu trữ bảo mật trên cơ sở dữ liệu.
            </p>

            <h3 className="font-bold text-slate-900 text-base">2. Mua phụ tùng chính hãng giao hàng COD toàn quốc</h3>
            <p>
              Hệ thống cung cấp đầy đủ các phụ tùng bảo dưỡng chính hãng như nhớt tổng hợp, nhông sên dĩa, lọc gió K&N, heo dầu Brembo, phuộc Ohlins với cam kết 100% tem niêm phong và đóng gói cẩn thận trước khi giao.
            </p>

            <h3 className="font-bold text-slate-900 text-base">3. Dịch vụ bảo dưỡng trực tiếp tại Showroom</h3>
            <p>
              Quý khách chỉ cần mang xe trực tiếp tới các chi nhánh Showroom Khang Moto tại TP.HCM, Hà Nội và Cần Thơ. Kỹ thuật viên sẽ chẩn đoán lỗi bằng máy OBD, báo giá minh bạch và thực hiện bảo dưỡng nhanh chóng.
            </p>
          </div>

          {/* CHÂN BÀI VIẾT */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500">Cảm ơn quý khách đã đồng hành cùng Khang Moto!</span>
            <button 
              onClick={() => handleNavClick('HOME')}
              className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-lg transition"
            >
              Trở về Trang chủ
            </button>
          </div>

        </article>

      </div>
    </div>
  );
}
