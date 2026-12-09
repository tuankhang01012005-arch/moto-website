import React from 'react';
import anhCuaHangImg from '../assets/anhcuahang.png';

export default function AboutPage({ handleNavClick, aboutSubTab = 'GENERAL', setAboutSubTab }) {
  return (
    <div className="bg-slate-100 pb-16 min-h-screen">

      {/* 1. BREADCRUMB THANH ĐIỀU HƯỚNG */}
      <div className="bg-slate-200/60 border-b border-slate-200 py-2.5 px-4 text-xs text-slate-600">
        <div className="max-w-7xl mx-auto flex items-center gap-2">
          <span
            className="hover:text-blue-600 cursor-pointer font-medium"
            onClick={() => handleNavClick('HOME')}
          >
            Trang chủ
          </span>
          <span>›</span>
          <span className="font-bold text-slate-900">Giới thiệu hệ thống</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* SIDEBAR TABS GIỚI THIỆU (BÊN TRÁI) */}
          <aside className="lg:col-span-3 space-y-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="relative border-b-2 border-slate-900 pb-2 mb-3">
                <h3 className="font-black text-slate-900 uppercase text-xs tracking-wide">VỀ KHANG MOTO</h3>
                <div className="absolute bottom-[-2px] left-0 w-10 h-[2px] bg-amber-500"></div>
              </div>

              <div className="space-y-1.5 text-xs font-bold">
                {[
                  { id: 'GENERAL', label: 'GIỚI THIỆU CHUNG', icon: 'ℹ️' },
                  { id: 'HISTORY', label: 'LỊCH SỬ HÌNH THÀNH', icon: '↺' },
                  { id: 'SHOWROOMS', label: 'HỆ THỐNG SHOWROOM', icon: '🏪' },
                  { id: 'REASONS', label: 'TẠI SAO CHỌN CHÚNG TÔI', icon: '⭐' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setAboutSubTab(tab.id)}
                    className={`w-full flex items-center gap-2.5 py-2.5 px-3 rounded-lg text-left transition ${aboutSubTab === tab.id
                      ? 'bg-red-600 text-white font-bold shadow-sm'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-red-600'
                      }`}
                  >
                    <span className="text-sm">{tab.icon}</span>
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Thông tin liên hệ nhanh */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3 text-xs">
              <div className="relative border-b border-slate-200 pb-2">
                <h4 className="font-black text-slate-900 uppercase text-xs">HOTLINE HỖ TRỢ</h4>
              </div>
              <div className="space-y-2">
                <div>
                  <span className="text-slate-500 block font-medium">Tư vấn bán hàng:</span>
                  <a href="tel:0901234567" className="font-black text-red-600 text-sm hover:underline">0901 234 567</a>
                </div>
                <div>
                  <span className="text-slate-500 block font-medium">Tổng đài cứu hộ 24/7:</span>
                  <a href="tel:19006789" className="font-black text-blue-600 text-sm hover:underline">1900 6789</a>
                </div>
              </div>
            </div>
          </aside>

          {/* MAIN CONTENT VÙNG NỘI DUNG (BÊN PHẢI) */}
          <main className="lg:col-span-9 bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">

            {/* TAB 1: GIỚI THIỆU CHUNG */}
            {aboutSubTab === 'GENERAL' && (
              <div className="space-y-6">
                <div className="relative border-b-2 border-slate-900 pb-2">
                  <h2 className="text-lg font-black text-slate-900 uppercase tracking-wide flex items-center gap-2">
                    <span>ℹ️</span> GIỚI THIỆU CHUNG VỀ KHANG MOTO
                  </h2>
                  <div className="absolute bottom-[-2px] left-0 w-16 h-[2px] bg-amber-500"></div>
                </div>

                <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
                  <p className="font-semibold text-slate-900">
                    Công Ty TNHH Thương Mại & Dịch Vụ Khang Moto xin gửi lời chào trân trọng và lời cảm ơn chân thành nhất đến toàn thể Quý khách hàng đã luôn tin tưởng, đồng hành cùng chúng tôi trong suốt thời gian qua.
                  </p>

                  <img
                    src={anhCuaHangImg}
                    alt="Showroom Khang Moto"
                    className="w-full h-auto rounded-2xl shadow-lg border border-slate-200 mt-5"
                  />

                  <p>
                    Khang Moto là hệ thống phân phối xe môtô phân khối lớn, xe tay ga, xe máy phổ thông chính hãng hàng đầu tại Việt Nam. Chúng tôi tự hào là đối tác chính thức cung cấp các dòng xe và phụ tùng cao cấp từ các thương hiệu đại danh toàn cầu như <strong>Honda, Yamaha, Vespa, Suzuki, Brembo, K&N, Ohlins, Akrapovic</strong>.
                  </p>

                  {/* 4 Trụ Cột Giá Trị Cốt Lõi */}
                  <div className="pt-2">
                    <h3 className="text-base font-black text-slate-900 uppercase tracking-wide mb-3">
                      🎯 4 GIÁ TRỊ CỐT LÕI CỦA CHÚNG TÔI
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1">
                        <div className="font-black text-red-600 text-sm flex items-center gap-1.5">
                          <span>🛡️</span> CHÍNH HÃNG 100%
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          Tất cả xe máy và phụ tùng đều có nguồn gốc xuất xứ rõ ràng, đầy đủ chứng nhận CO/CQ từ nhà sản xuất.
                        </p>
                      </div>

                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1">
                        <div className="font-black text-amber-600 text-sm flex items-center gap-1.5">
                          <span>🤝</span> TẬN TÂM PHỤC VỤ
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          Tư vấn trung thực, báo giá minh bạch niêm yết, không phát sinh chi phí ẩn ngoài hợp đồng.
                        </p>
                      </div>

                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1">
                        <div className="font-black text-blue-600 text-sm flex items-center gap-1.5">
                          <span>🛠️</span> KỸ THUẬT CHUYÊN SÂU
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          Đội ngũ kỹ thuật viên được đào tạo bài bản, trang bị máy chẩn đoán đọc lỗi OBD thế hệ mới.
                        </p>
                      </div>

                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1">
                        <div className="font-black text-emerald-600 text-sm flex items-center gap-1.5">
                          <span>🚚</span> GIAO HÀNG TOÀN QUỐC
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          Hỗ trợ vận chuyển xe môtô bằng xe bán tải chuyên dụng và giao phụ tùng COD tận nhà an toàn.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* 4 Thống kê ấn tượng */}
                  <div className="bg-slate-900 text-white p-6 rounded-xl grid grid-cols-2 md:grid-cols-4 gap-4 text-center mt-6 shadow-md">
                    <div>
                      <div className="text-2xl font-black text-amber-400">15+ Năm</div>
                      <div className="text-xs text-slate-400 font-semibold mt-1">Kinh Nghiệm Ngành Xe</div>
                    </div>
                    <div>
                      <div className="text-2xl font-black text-red-500">3 Showroom</div>
                      <div className="text-xs text-slate-400 font-semibold mt-1">Tại TP.HCM, HN, Cần Thơ</div>
                    </div>
                    <div>
                      <div className="text-2xl font-black text-emerald-400">20,000+</div>
                      <div className="text-xs text-slate-400 font-semibold mt-1">Khách Hàng Tin Dùng</div>
                    </div>
                    <div>
                      <div className="text-2xl font-black text-blue-400">100%</div>
                      <div className="text-xs text-slate-400 font-semibold mt-1">Bảo Hành Chính Hãng</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: LỊCH SỬ HÌNH THÀNH */}
            {aboutSubTab === 'HISTORY' && (
              <div className="space-y-6">
                <div className="relative border-b-2 border-slate-900 pb-2">
                  <h2 className="text-lg font-black text-slate-900 uppercase tracking-wide flex items-center gap-2">
                    <span>↺</span> LỊCH SỬ HÌNH THÀNH & PHÁT TRIỂN
                  </h2>
                  <div className="absolute bottom-[-2px] left-0 w-16 h-[2px] bg-amber-500"></div>
                </div>

                <div className="space-y-6 text-sm text-slate-700">
                  <p className="leading-relaxed">
                    Hành trình 15 năm hình thành và phát triển của Khang Moto là minh chứng cho sự nỗ lực không ngừng nghỉ nhằm mang tới những chiếc xe chất lượng nhất cho cộng đồng yêu xe máy tại Việt Nam:
                  </p>

                  <div className="relative border-l-2 border-red-600 ml-4 pl-6 space-y-6">

                    <div className="relative">
                      <div className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-red-600 border-4 border-white shadow"></div>
                      <span className="bg-red-100 text-red-700 font-black text-xs px-2.5 py-0.5 rounded">NĂM 2010</span>
                      <h4 className="font-bold text-slate-900 text-sm mt-1">Khởi Đầu Từ Cửa Hàng Sửa Chữa Nhỏ</h4>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        Thành lập tiệm sửa chữa và bảo dưỡng xe máy đầu tiên tại TP. Hồ Chí Minh với 3 kỹ thuật viên tràn đầy nhiệt huyết.
                      </p>
                    </div>

                    <div className="relative">
                      <div className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-amber-500 border-4 border-white shadow"></div>
                      <span className="bg-amber-100 text-amber-800 font-black text-xs px-2.5 py-0.5 rounded">NĂM 2015</span>
                      <h4 className="font-bold text-slate-900 text-sm mt-1">Trở Thành Đại Lý Phụ Tùng Môtô Chính Hãng</h4>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        Ký kết hợp tác phân phối phụ tùng môtô chính hãng từ các thương hiệu danh tiếng quốc tế như K&N, Brembo, Ohlins, Akrapovic.
                      </p>
                    </div>

                    <div className="relative">
                      <div className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-blue-600 border-4 border-white shadow"></div>
                      <span className="bg-blue-100 text-blue-800 font-black text-xs px-2.5 py-0.5 rounded">NĂM 2020</span>
                      <h4 className="font-bold text-slate-900 text-sm mt-1">Mở Rộng Chuỗi Showroom 3 Miền</h4>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        Chính thức khánh thành các Showroom quy mô lớn tại Hà Nội, TP.HCM và Cần Thơ, ra mắt dịch vụ đặt cọc xe máy trực tuyến.
                      </p>
                    </div>

                    <div className="relative">
                      <div className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-emerald-600 border-4 border-white shadow"></div>
                      <span className="bg-emerald-100 text-emerald-800 font-black text-xs px-2.5 py-0.5 rounded">NĂM 2026</span>
                      <h4 className="font-bold text-slate-900 text-sm mt-1">Chuyển Đổi Số Nền Tảng Thương Mại Điện Tử</h4>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        Tiên phong áp dụng hệ thống E-commerce hiện đại, đồng bộ CSDL PostgreSQL bảo mật và tối ưu trải nghiệm khách hàng.
                      </p>
                    </div>

                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: HỆ THỐNG SHOWROOM */}
            {aboutSubTab === 'SHOWROOMS' && (
              <div className="space-y-6">
                <div className="relative border-b-2 border-slate-900 pb-2">
                  <h2 className="text-lg font-black text-slate-900 uppercase tracking-wide flex items-center gap-2">
                    <span>🏪</span> HỆ THỐNG SHOWROOM TRƯNG BÀY KHANG MOTO
                  </h2>
                  <div className="absolute bottom-[-2px] left-0 w-16 h-[2px] bg-amber-500"></div>
                </div>

                <div className="space-y-4">
                  <p className="text-sm text-slate-700">
                    Quý khách có thể ghé thăm trực tiếp các Showroom của Khang Moto để trải nghiệm, lái thử xe và nhận tư vấn chuyên sâu:
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Showroom TP.HCM */}
                    <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-3 flex flex-col justify-between">
                      <div className="space-y-2">
                        <span className="bg-red-600 text-white font-black text-[10px] uppercase px-2 py-0.5 rounded">
                          CHI NHÁNH TP.HCM
                        </span>
                        <h4 className="font-black text-slate-900 text-sm">Showroom Q.5 TP.HCM</h4>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          📍 102 Nguyễn Trãi, Phường 3, Quận 5, TP. Hồ Chí Minh
                        </p>
                        <p className="text-xs text-slate-600">
                          📞 Hotline: <strong className="text-slate-900">0901 234 567</strong>
                        </p>
                        <p className="text-xs text-slate-600">
                          ⏰ Giờ mở cửa: 08:00 - 18:00 (Tất cả các ngày)
                        </p>
                      </div>
                      <button
                        onClick={() => handleNavClick('PRODUCTS')}
                        className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2 rounded-lg transition text-center"
                      >
                        Xem Xe Tại Showroom này
                      </button>
                    </div>

                    {/* Showroom Hà Nội */}
                    <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-3 flex flex-col justify-between">
                      <div className="space-y-2">
                        <span className="bg-blue-600 text-white font-black text-[10px] uppercase px-2 py-0.5 rounded">
                          CHI NHÁNH HÀ NỘI
                        </span>
                        <h4 className="font-black text-slate-900 text-sm">Showroom Cầu Giấy Hà Nội</h4>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          📍 45 Cầu Giấy, Quan Hoa, Quận Cầu Giấy, Hà Nội
                        </p>
                        <p className="text-xs text-slate-600">
                          📞 Hotline: <strong className="text-slate-900">0987 654 321</strong>
                        </p>
                        <p className="text-xs text-slate-600">
                          ⏰ Giờ mở cửa: 08:00 - 18:00 (Tất cả các ngày)
                        </p>
                      </div>
                      <button
                        onClick={() => handleNavClick('PRODUCTS')}
                        className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2 rounded-lg transition text-center"
                      >
                        Xem Xe Tại Showroom này
                      </button>
                    </div>

                    {/* Showroom Cần Thơ */}
                    <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-3 flex flex-col justify-between">
                      <div className="space-y-2">
                        <span className="bg-emerald-600 text-white font-black text-[10px] uppercase px-2 py-0.5 rounded">
                          CHI NHÁNH CẦN THƠ
                        </span>
                        <h4 className="font-black text-slate-900 text-sm">Showroom Ninh Kiều Cần Thơ</h4>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          📍 88 Nguyễn Văn Cừ, An Khánh, Ninh Kiều, Cần Thơ
                        </p>
                        <p className="text-xs text-slate-600">
                          📞 Hotline: <strong className="text-slate-900">0912 345 678</strong>
                        </p>
                        <p className="text-xs text-slate-600">
                          ⏰ Giờ mở cửa: 08:00 - 18:00 (Tất cả các ngày)
                        </p>
                      </div>
                      <button
                        onClick={() => handleNavClick('PRODUCTS')}
                        className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2 rounded-lg transition text-center"
                      >
                        Xem Xe Tại Showroom này
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: TẠI SAO CHỌN KHANG MOTO */}
            {aboutSubTab === 'REASONS' && (
              <div className="space-y-6">
                <div className="relative border-b-2 border-slate-900 pb-2">
                  <h2 className="text-lg font-black text-slate-900 uppercase tracking-wide flex items-center gap-2">
                    <span>⭐</span> TẠI SAO BẠN NÊN LỰA CHỌN KHANG MOTO?
                  </h2>
                  <div className="absolute bottom-[-2px] left-0 w-16 h-[2px] bg-amber-500"></div>
                </div>

                <div className="space-y-4 text-xs text-slate-700">
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                    <h4 className="font-black text-red-600 text-sm">1. GIÁ BÁN NIÊM YẾT MINH BẠCH - KHÔNG ĐỘN GIÁ</h4>
                    <p className="leading-relaxed text-slate-600">
                      Chúng tôi cam kết bán đúng giá niêm yết từ nhà sản xuất, không ép giá kèm phụ kiện rườm rà. Mỗi chiếc xe bán ra đều được minh bạch mọi khoản chi phí lăn bánh.
                    </p>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                    <h4 className="font-black text-blue-600 text-sm">2. CHẾ ĐỘ BẢO HÀNH DÀI HẠN 3 NĂM HOẶC 30.000 KM</h4>
                    <p className="leading-relaxed text-slate-600">
                      Mọi dòng xe máy và môtô bán tại Khang Moto đều hưởng trọn vẹn chính sách bảo hành chính hãng 3 năm cùng 6 lần kiểm tra định kỳ miễn phí tiền công.
                    </p>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                    <h4 className="font-black text-amber-600 text-sm">3. DỊCH VỤ CỨU HỘ VÀ HỖ TRỢ 24/7</h4>
                    <p className="leading-relaxed text-slate-600">
                      Đội cứu hộ lưu động 1900-6789 sẵn sàng hỗ trợ bạn khi xe gặp sự cố lủng lốp, hết bình hoặc chết máy bất kỳ lúc nào trên đường.
                    </p>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                    <h4 className="font-black text-emerald-600 text-sm">4. HỖ TRỢ TRẢ GÓP LÃI SUẤT ƯU ĐÃI & THU CỦ ĐỔI MỚI</h4>
                    <p className="leading-relaxed text-slate-600">
                      Liên kết với các ngân hàng lớn hỗ trợ trả góp lãi suất cực thấp, thủ tục xét duyệt nhanh trong 15 phút chỉ cần CCCD. Hỗ trợ định giá thu mua xe cũ giá tốt nhất.
                    </p>
                  </div>
                </div>
              </div>
            )}

          </main>
        </div>
      </div>

    </div>
  );
}