import React, { useState, useEffect, useMemo } from 'react';
import { showToast } from '../utils/toast';
import { getAuthHeaders, apiUrl } from '../utils/authFetch';

const SHOWROOM_BRANCHES = [
  'Showroom TP.HCM - 102 Nguyễn Trãi, P.3, Q.5',
  'Showroom Hà Nội - 45 Cầu Giấy, Quan Hoa, Cầu Giấy',
  'Showroom Cần Thơ - 88 Nguyễn Văn Cừ, An Khánh, Ninh Kiều'
];

const TIME_SLOTS = ['08:30', '10:00', '13:30', '15:00', '16:30'];

const APPOINTMENT_STATUS_META = {
  pending: { label: '⏳ Chờ Showroom duyệt', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  confirmed: { label: '✅ Đã xác nhận lịch', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
  completed: { label: '🎉 Đã hoàn thành', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  cancelled: { label: '❌ Đã hủy', cls: 'bg-red-50 text-red-600 border-red-200 line-through' }
};

export default function ServicesPage({ handleNavClick, currentUser, bikeProducts = [] }) {
  const [activeTab, setActiveTab] = useState('ALL');

  const todayStr = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }, []);

  const testRideBikes = useMemo(() => {
    const bikes = bikeProducts.filter((p) => !p.category || p.category === 'XE MÁY');
    if (bikes.length > 0) return bikes;
    return [
      { name: 'Yamaha YZF-R3 2024', brand: 'Yamaha', price: '132,000,000 đ' },
      { name: 'Honda CBR650R ABS', brand: 'Honda', price: '254,000,000 đ' },
      { name: 'Kawasaki Z900 ABS', brand: 'Kawasaki', price: '320,000,000 đ' },
      { name: 'Vespa Sprint 125 i-Get', brand: 'Vespa', price: '82,500,000 đ' }
    ];
  }, [bikeProducts]);

  const servicesList = [
    {
      id: 'MAINTENANCE',
      type: 'BAO_DUONG',
      title: '🛠️ Gói Bảo Dưỡng Định Kỳ Trọn Gói',
      price: '250,000 đ',
      time: '60 - 90 phút',
      badge: 'Phổ biến nhất',
      desc: 'Kiểm tra tổng quát 24 hạng mục an toàn, vệ sinh kim phun/nồi xe ga bằng sóng siêu âm, thay nhớt máy chính hãng, tăng sên & căn chỉnh phanh.',
      features: [
        'Vệ sinh & canh chỉnh bộ nồi xe tay ga / nhông sên dĩa xe số',
        'Vệ sinh họng ga, kim phun xăng điện tử FI bằng dung dịch chuyên dụng',
        'Kiểm tra phanh đĩa/ABS, nước làm mát, lọc gió, bu gi',
        'Miễn phí rửa xe bọt tuyết sạch sẽ sau khi hoàn tất'
      ]
    },
    {
      id: 'REPAIR',
      type: 'SUA_CHUA',
      title: '🔧 Sửa Chữa & Đại Tu Động Cơ',
      price: 'Báo giá trực tiếp',
      time: '1 - 3 ngày',
      badge: 'KTV Chuyên sâu',
      desc: 'Khắc phục triệt để tiếng kêu rọc nồi, hở bạc xả khói, rỉ dầu máy, làm lại đầu lòng piston xúp pắp zin chính hãng Honda, Yamaha, Vespa.',
      features: [
        'Đại tu động cơ môtô phân khối lớn & xe tay ga/xe số',
        'Thay thế phụ tùng động cơ chính hãng 100% có tem niêm phong',
        'Cân chỉnh cam xúp pắp chuẩn sai số kỹ thuật nhà sản xuất',
        'Bảo hành máy 6 tháng hoặc 10.000 km'
      ]
    },
    {
      id: 'PAINT_PPF',
      type: 'TAN_TRANG',
      title: '🎨 Sơn Đổi Màu & Dán PPF TPU Bảo Vệ',
      price: 'Từ 1,800,000 đ',
      time: '2 - 4 ngày',
      badge: 'Công nghệ Đức',
      desc: 'Sơn hấp nhiệt phòng sơn ô tô khép kín bảo hành 3 năm không bong tróc, dán phim bảo vệ PPF TPU tự phục hồi vết xước, sơn dọn mới dàn chân.',
      features: [
        'Sơn dọn mới toàn bộ dàn áo, dàn chân, lốc máy môtô',
        'Dán phim PPF TPU bảo vệ chóa đèn và dàn áo chống đá dăm',
        'Sơn phối màu mâm đúc & heo dầu thể thao theo yêu cầu',
        'Thiết kế tem đấu & dán tem trùm cá tính'
      ]
    },
    {
      id: 'TUNING',
      type: 'DO_XE',
      title: '⚡ Nâng Cấp Đồ Chơi & Độ Xe',
      price: 'Tùy chọn cấu hình',
      time: '2 - 5 giờ',
      badge: 'Hiệu năng cao',
      desc: 'Tư vấn & lắp đặt phụ tùng độ chính hãng: Phuộc Ohlins/YSS, Heo dầu Brembo/Nissin, Pô Akrapovic/SC Project, Đèn trợ sáng L4X/Tun.',
      features: [
        'Nâng cấp hệ thống phanh thắng an toàn cho môtô & tay ga',
        'Thay phuộc nhún đút gầm/bình dầu tăng độ êm ái khi đi phượt',
        'Lắp mạch đèn tăng sáng LED và công tắc passing chuyên nghiệp',
        'Canh chỉnh Remap ECU / Dyno giúp tối ưu công suất máy'
      ]
    },
    {
      id: 'RESCUE',
      type: 'CUU_HO',
      title: '🚑 Cứu Hộ Môtô & Xe Máy 24/7',
      price: 'Hotline: 1900-6789',
      time: 'Có mặt trong 30p',
      badge: 'Hỗ trợ 24/7',
      desc: 'Dịch vụ cứu hộ lưu động tận nơi khi xe bị chết máy, lủng lốp, hết bình điện hoặc gặp sự cố bất ngờ trên đường.',
      features: [
        'Xe bán tải chuyên dụng chở môtô PKL an toàn tuyệt đối',
        'KTV đến tận nhà hoặc vị trí gặp sự cố xử lý tại chỗ',
        'Kích bình ắc quy, vá xe không ruột và châm xăng khẩn cấp',
        'Miễn phí công cứu hộ cho khách hàng thân thiết Khang Moto'
      ]
    },
    {
      id: 'INSPECTION',
      type: 'KIEM_DINH',
      title: '📜 Kiểm Định & Định Giá Xe Cũ',
      price: '300,000 đ / lượt',
      time: '45 phút',
      badge: 'Chính xác 100%',
      desc: 'Kiểm tra 50 hạng mục kỹ thuật xe máy cũ trước khi giao dịch mua bán, thẩm định tình trạng khung sườn máy móc & tư vấn sang tên.',
      features: [
        'Đo chuẩn khung sườn chống đâm đụng, tai nạn, ngập nước',
        'Soi mã số khung số máy chống xe tháp, xe giả giấy tờ',
        'Test lỗi đọc mã lỗi phun xăng bằng máy chẩn đoán OBD',
        'Cấp giấy chứng nhận tình trạng xe minh bạch'
      ]
    }
  ];

  const pricingTable = [
    { service: 'Thay nhớt máy số / nhớt lap tay ga', standard: '120,000 đ', premium: '280,000 đ (Nhớt tổng hợp)', note: 'Bao gồm công thay' },
    { service: 'Vệ sinh nồi tay ga trọn gói', standard: '150,000 đ', premium: '250,000 đ (Thay bi nồi/dây curoa)', note: 'Bao gồm kiểm tra bi nồi' },
    { service: 'Vệ sinh kim phun & họng ga FI', standard: '180,000 đ', premium: '300,000 đ (Chẩn đoán máy OBD)', note: 'Sóng siêu âm chuyên dụng' },
    { service: 'Bảo dưỡng phanh ABS / Phanh đĩa', standard: '100,000 đ', premium: '220,000 đ (Thay dầu phanh Dot4)', note: 'Vệ sinh heo dầu & má phanh' },
    { service: 'Rửa xe bọt tuyết & dưỡng dàn áo', standard: '40,000 đ', premium: '100,000 đ (Tẩy ố lốc máy)', note: 'Tặng kèm xịt dưỡng sên' }
  ];

  const filteredServices = servicesList.filter((srv) => {
    if (activeTab === 'ALL') return true;
    return srv.type === activeTab;
  });

  // STATE ĐẶT LỊCH BẢO DƯỠNG & LÁI THỬ XE
  const [bookingType, setBookingType] = useState('MAINTENANCE'); // 'MAINTENANCE' | 'TEST_RIDE'
  const [selectedService, setSelectedService] = useState('🛠️ Gói Bảo Dưỡng Định Kỳ Trọn Gói');
  const [selectedBike, setSelectedBike] = useState('');
  const [bikePlateOrModel, setBikePlateOrModel] = useState('');
  const [showroomBranch, setShowroomBranch] = useState(SHOWROOM_BRANCHES[0]);
  const [appointmentDate, setAppointmentDate] = useState(todayStr);
  const [appointmentTime, setAppointmentTime] = useState(TIME_SLOTS[0]);
  const [customerName, setCustomerName] = useState(currentUser?.full_name || currentUser?.fullName || '');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone || '');
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email || '');
  const [note, setNote] = useState('');
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [lastBookedCode, setLastBookedCode] = useState('');

  const [myAppointments, setMyAppointments] = useState([]);
  const [lookupKey, setLookupKey] = useState('');

  useEffect(() => {
    if (testRideBikes.length > 0 && !selectedBike) {
      setSelectedBike(testRideBikes[0].name);
    }
  }, [testRideBikes, selectedBike]);

  useEffect(() => {
    if (currentUser) {
      setCustomerName((prev) => prev || currentUser.full_name || currentUser.fullName || '');
      setCustomerPhone((prev) => prev || currentUser.phone || '');
      setCustomerEmail((prev) => prev || currentUser.email || '');
    }
  }, [currentUser]);

  const fetchMyAppointments = async (emailVal, phoneVal) => {
    if (!emailVal && !phoneVal) return;
    try {
      const params = new URLSearchParams();
      if (emailVal) params.set('email', emailVal);
      if (phoneVal) params.set('phone', phoneVal);
      const res = await fetch(apiUrl(`/api/appointments/my-appointments?${params.toString()}`), {
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.appointments)) {
        setMyAppointments(data.appointments);
      }
    } catch (err) {
      console.error('Lỗi tải lịch hẹn:', err);
    }
  };

  useEffect(() => {
    if (currentUser?.email || currentUser?.phone) {
      fetchMyAppointments(currentUser.email, currentUser.phone);
    }
  }, [currentUser]);

  const scrollToBooking = (mode, prefillValue = '') => {
    setBookingType(mode);
    if (mode === 'MAINTENANCE' && prefillValue) {
      setSelectedService(prefillValue);
    } else if (mode === 'TEST_RIDE' && prefillValue) {
      setSelectedBike(prefillValue);
    }
    const el = document.getElementById('booking-form');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    const serviceOrBike = bookingType === 'TEST_RIDE'
      ? (selectedBike || testRideBikes[0]?.name || 'Xe máy Showroom')
      : selectedService;

    if (!customerName.trim() || !customerPhone.trim()) {
      showToast('Vui lòng nhập Họ tên và Số điện thoại liên hệ!', 'error');
      return;
    }

    setSubmittingBooking(true);
    setLastBookedCode('');
    try {
      const res = await fetch(apiUrl('/api/appointments'), {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          bookingType,
          serviceOrBike,
          bikePlateOrModel: bookingType === 'MAINTENANCE' ? bikePlateOrModel : 'Đăng ký lái thử tại Showroom',
          showroomBranch,
          appointmentDate,
          appointmentTime,
          customerName,
          customerPhone,
          customerEmail,
          note
        })
      });
      const data = await res.json();
      if (data.success) {
        const code = data.appointment?.appointment_code || '';
        setLastBookedCode(code);
        showToast(data.message || 'Đặt lịch hẹn thành công!', 'success');
        setNote('');
        fetchMyAppointments(customerEmail, customerPhone);
      } else {
        showToast(data.message || 'Không thể đặt lịch hẹn!', 'error');
      }
    } catch (err) {
      console.error('Lỗi gửi đặt lịch:', err);
      showToast('Lỗi kết nối tới server khi đặt lịch hẹn!', 'error');
    } finally {
      setSubmittingBooking(false);
    }
  };

  const handleCancelMyAppointment = async (appointmentId) => {
    try {
      const res = await fetch(apiUrl(`/api/appointments/${appointmentId}/status`), {
        method: 'PUT',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ status: 'cancelled' })
      });
      const data = await res.json();
      if (data.success) {
        showToast('Đã hủy lịch hẹn thành công!', 'success');
        setMyAppointments((prev) =>
          prev.map((a) => (a.appointment_id === appointmentId ? { ...a, status: 'cancelled' } : a))
        );
      } else {
        showToast(data.message || 'Không thể hủy lịch hẹn!', 'error');
      }
    } catch (err) {
      console.error('Lỗi hủy lịch:', err);
      showToast('Lỗi kết nối khi hủy lịch hẹn!', 'error');
    }
  };

  return (
    <div className="bg-slate-100 pb-12 min-h-screen">
      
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
          <span className="font-bold text-slate-900">Dịch vụ & Bảo dưỡng</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pt-6 space-y-6">
        
        {/* 2. BANNER TIÊU ĐỀ NỔI BẬT */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="relative border-b-2 border-slate-900 pb-2">
              <h1 className="text-xl font-black text-slate-900 uppercase tracking-wide flex items-center gap-2">
                <span>🔧</span> TRUNG TÂM DỊCH VỤ & BẢO DƯỠNG MÔTÔ KHANG MOTO
              </h1>
              <div className="absolute bottom-[-2px] left-0 w-16 h-[2px] bg-amber-500"></div>
            </div>
            <p className="text-xs text-slate-600 mt-2">
              Đặt lịch bảo dưỡng hoặc đăng ký lái thử xe trực tuyến để được ưu tiên tiếp nhận ngay khi đến Showroom Khang Moto!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => scrollToBooking('MAINTENANCE')}
              className="bg-slate-900 hover:bg-slate-800 text-amber-400 font-black text-xs uppercase px-4 py-2.5 rounded-xl transition shadow flex items-center gap-1.5"
            >
              <span>📅</span> Đặt Lịch Bảo Dưỡng
            </button>
            <button
              type="button"
              onClick={() => scrollToBooking('TEST_RIDE')}
              className="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase px-4 py-2.5 rounded-xl transition shadow flex items-center gap-1.5"
            >
              <span>🏍️</span> Đăng Ký Lái Thử Xe
            </button>
            <a
              href="tel:19006789"
              className="bg-red-600 hover:bg-red-700 text-white font-black text-xs uppercase px-4 py-2.5 rounded-xl transition shadow flex items-center gap-1.5"
            >
              <span>📞</span> Cứu Hộ: 1900-6789
            </a>
          </div>
        </div>

        {/* 3. QUY TRÌNH 4 BƯỚC PHỤC VỤ TẠI SHOWROOM */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="relative border-b-2 border-slate-900 pb-2">
            <h3 className="font-black text-slate-900 uppercase text-sm tracking-wide flex items-center gap-2">
              <span>🚀</span> QUY TRÌNH ĐẶT LỊCH & PHỤC VỤ TẠI SHOWROOM KHANG MOTO
            </h3>
            <div className="absolute bottom-[-2px] left-0 w-16 h-[2px] bg-amber-500"></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-2">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="w-8 h-8 rounded-full bg-red-600 text-white font-black text-sm flex items-center justify-center shadow">1</div>
              <h4 className="font-bold text-slate-900 text-xs uppercase">BƯỚC 1: ĐẾN SHOWROOM</h4>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Mang xe trực tiếp đến bất kỳ chi nhánh Khang Moto gần nhất từ 8h00 - 18h00 hàng ngày.
              </p>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="w-8 h-8 rounded-full bg-amber-500 text-slate-950 font-black text-sm flex items-center justify-center shadow">2</div>
              <h4 className="font-bold text-slate-900 text-xs uppercase">BƯỚC 2: KIỂM TRA & BÁO GIÁ</h4>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Kỹ thuật viên kiểm tra máy móc, chẩn đoán bằng thiết bị OBD và báo giá minh bạch trước khi làm.
              </p>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-black text-sm flex items-center justify-center shadow">3</div>
              <h4 className="font-bold text-slate-900 text-xs uppercase">BƯỚC 3: THỰC HIỆN BẢO DƯỠNG</h4>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Thực hiện thay phụ tùng chính hãng 100%, khách có thể xem trực tiếp quá trình làm việc tại phòng chờ.
              </p>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-black text-sm flex items-center justify-center shadow">4</div>
              <h4 className="font-bold text-slate-900 text-xs uppercase">BƯỚC 4: RỬA XE & BÀN GIAO</h4>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Rửa xe bọt tuyết sạch sẽ miễn phí, bàn giao xe chạy thử và giao phiếu bảo hành dịch vụ.
              </p>
            </div>
          </div>
        </div>

        {/* 4. BỐ CỤC SIDEBAR + MAIN CONTENT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* SIDEBAR BỘ LỌC DỊCH VỤ (BÊN TRÁI) */}
          <aside className="lg:col-span-3 space-y-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="relative border-b-2 border-slate-900 pb-2 mb-3">
                <h3 className="font-black text-slate-900 uppercase text-xs tracking-wide">DANH MỤC DỊCH VỤ</h3>
                <div className="absolute bottom-[-2px] left-0 w-10 h-[2px] bg-amber-500"></div>
              </div>

              <div className="space-y-1.5 text-xs font-bold">
                {[
                  { id: 'ALL', label: 'TẤT CẢ DỊCH VỤ', icon: '⚡' },
                  { id: 'BAO_DUONG', label: 'BẢO DƯỠNG ĐỊNH KỲ', icon: '🛠️' },
                  { id: 'SUA_CHUA', label: 'SỬA CHỮA ĐỘNG CƠ', icon: '🔧' },
                  { id: 'TAN_TRANG', label: 'SƠN & DÁN PPF', icon: '🎨' },
                  { id: 'DO_XE', label: 'NÂNG CẤP ĐỘ XE', icon: '⚡' },
                  { id: 'CUU_HO', label: 'CỨU HỘ 24/7', icon: '🚑' },
                  { id: 'KIEM_DINH', label: 'KIỂM ĐỊNH XE CỦ', icon: '📜' }
                ].map((item) => (
                  <button 
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-2 py-2 px-2.5 rounded-lg text-left transition ${
                      activeTab === item.id 
                        ? 'bg-red-600 text-white font-bold shadow-sm' 
                        : 'text-slate-700 hover:bg-slate-100 hover:text-red-600'
                    }`}
                  >
                    <span className="text-sm">{item.icon}</span>
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Khối Địa Chỉ Showroom Trực Tiếp */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <div className="relative border-b border-slate-200 pb-2">
                <h4 className="font-black text-slate-900 uppercase text-xs">📍 SHOWROOM TIẾP NHẬN</h4>
              </div>
              <ul className="space-y-2.5 text-xs text-slate-700 font-medium">
                <div>
                  <strong className="text-slate-900 block font-bold">Showroom TP.HCM:</strong>
                  <span className="text-slate-600 text-[11px]">102 Nguyễn Trãi, Phường 3, Quận 5</span>
                </div>
                <div>
                  <strong className="text-slate-900 block font-bold">Showroom Hà Nội:</strong>
                  <span className="text-slate-600 text-[11px]">45 Cầu Giấy, Quan Hoa, Cầu Giấy</span>
                </div>
                <div>
                  <strong className="text-slate-900 block font-bold">Showroom Cần Thơ:</strong>
                  <span className="text-slate-600 text-[11px]">88 Nguyễn Văn Cừ, An Khánh, Ninh Kiều</span>
                </div>
              </ul>
            </div>
          </aside>

          {/* MAIN DANH SÁCH DỊCH VỤ (BÊN PHẢI) */}
          <main className="lg:col-span-9 space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredServices.map((srv) => (
                <div 
                  key={srv.id}
                  className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between shadow-sm hover:shadow-md transition space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <span className="bg-red-50 text-red-600 border border-red-200 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">
                        {srv.badge}
                      </span>
                      <span className="text-slate-500 font-semibold text-xs">⏱️ {srv.time}</span>
                    </div>

                    <div>
                      <h3 className="font-black text-slate-900 text-base hover:text-red-600 transition">
                        {srv.title}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {srv.desc}
                      </p>
                    </div>

                    <ul className="space-y-1.5 pt-2 border-t border-slate-100 text-xs text-slate-700 font-medium">
                      {srv.features.map((ft, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-1.5">
                          <span className="text-red-600 font-bold">✓</span>
                          <span>{ft}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold">Giá tham khảo:</span>
                      <span className="text-red-600 font-black text-sm">{srv.price}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => scrollToBooking('MAINTENANCE', srv.title)}
                      className="bg-slate-900 hover:bg-red-600 text-white font-bold text-[11px] px-3.5 py-2 rounded-xl transition shadow-sm flex items-center gap-1"
                    >
                      <span>📅</span> Đặt lịch gói này
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* BẢNG GIÁ DỊCH VỤ NIÊM YẾT */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <div className="relative border-b-2 border-slate-900 pb-2 flex items-center justify-between">
                <h3 className="font-black text-slate-900 uppercase text-sm tracking-wide">
                  📋 BẢNG GIÁ NIÊM YẾT DỊCH VỤ TẠI CỬA HÀNG
                </h3>
                <div className="absolute bottom-[-2px] left-0 w-16 h-[2px] bg-amber-500"></div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 font-bold uppercase text-[11px] border-b border-slate-200">
                      <th className="p-3">Hạng Mục Dịch Vụ</th>
                      <th className="p-3">Gói Tiêu Chuẩn</th>
                      <th className="p-3">Gói Cao Cấp / Môtô</th>
                      <th className="p-3">Ghi Chú</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {pricingTable.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 transition">
                        <td className="p-3 font-bold text-slate-900 flex items-center gap-1.5">
                          <span className="text-red-600">•</span> {row.service}
                        </td>
                        <td className="p-3 font-semibold text-slate-800">{row.standard}</td>
                        <td className="p-3 font-black text-red-600">{row.premium}</td>
                        <td className="p-3 text-slate-500 italic text-[11px]">{row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* FORM ĐẶT LỊCH BẢO DƯỠNG & ĐĂNG KÝ LÁI THỬ XE */}
            <div id="booking-form" className="bg-white p-6 rounded-xl border-2 border-slate-900 shadow-md space-y-5 scroll-mt-20">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <h3 className="font-black text-slate-900 uppercase text-base tracking-wide flex items-center gap-2">
                    <span>📅</span> ĐẶT LỊCH HẸN SHOWROOM TRỰC TUYẾN
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Chọn dịch vụ bảo dưỡng hoặc mẫu xe muốn lái thử, chi nhánh và khung giờ phù hợp với bạn.
                  </p>
                </div>

                {/* Tab chuyển đổi Bảo dưỡng / Lái thử */}
                <div className="bg-slate-100 p-1 rounded-xl border border-slate-200 flex text-xs font-black">
                  <button
                    type="button"
                    onClick={() => setBookingType('MAINTENANCE')}
                    className={`px-3.5 py-2 rounded-lg transition ${
                      bookingType === 'MAINTENANCE'
                        ? 'bg-red-600 text-white shadow'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    🛠️ Bảo Dưỡng / Sửa Chữa
                  </button>
                  <button
                    type="button"
                    onClick={() => setBookingType('TEST_RIDE')}
                    className={`px-3.5 py-2 rounded-lg transition ${
                      bookingType === 'TEST_RIDE'
                        ? 'bg-blue-600 text-white shadow'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    🏍️ Lái Thử Xe Showroom
                  </button>
                </div>
              </div>

              {lastBookedCode && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <p className="font-black text-emerald-800 text-sm">
                      🎉 Đặt lịch hẹn thành công! Mã lịch của bạn: <span className="font-mono text-red-600">#{lastBookedCode}</span>
                    </p>
                    <p className="text-emerald-700">
                      Yêu cầu đã được lưu vào hệ thống. Nhân viên Showroom sẽ xác nhận lịch hẹn của bạn sớm nhất.
                    </p>
                  </div>
                </div>
              )}

              <form onSubmit={handleBookingSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {bookingType === 'MAINTENANCE' ? (
                  <>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Chọn Dịch Vụ Bảo Dưỡng / Sửa Chữa (*)</label>
                      <select
                        value={selectedService}
                        onChange={(e) => setSelectedService(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 font-semibold focus:outline-none focus:border-red-600"
                      >
                        {servicesList.map((srv) => (
                          <option key={srv.id} value={srv.title}>
                            {srv.title} ({srv.price})
                          </option>
                        ))}
                        {pricingTable.map((row) => (
                          <option key={row.service} value={row.service}>
                            🔧 {row.service} ({row.standard})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Dòng Xe & Biển Số Của Bạn</label>
                      <input
                        type="text"
                        placeholder="VD: Honda CBR650R - 59A3-12345"
                        value={bikePlateOrModel}
                        onChange={(e) => setBikePlateOrModel(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-slate-800 font-semibold focus:outline-none focus:border-red-600"
                      />
                    </div>
                  </>
                ) : (
                  <div className="md:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">Chọn Mẫu Xe Muốn Lái Thử Tại Showroom (*)</label>
                    <select
                      value={selectedBike}
                      onChange={(e) => setSelectedBike(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 font-bold focus:outline-none focus:border-blue-600"
                    >
                      {testRideBikes.map((bike, bIdx) => (
                        <option key={bike.id || bike.product_id || bIdx} value={bike.name}>
                          🏍️ {bike.name} {bike.brand ? `(${bike.brand})` : ''} — {bike.price}
                        </option>
                      ))}
                    </select>
                    <p className="text-[11px] text-blue-600 mt-1 font-medium">
                      💡 Quý khách vui lòng mang theo GPLX hạng A1/A2 phù hợp khi đến Showroom lái thử xe.
                    </p>
                  </div>
                )}

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Chọn Chi Nhánh Showroom (*)</label>
                  <select
                    value={showroomBranch}
                    onChange={(e) => setShowroomBranch(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 font-semibold focus:outline-none focus:border-red-600"
                  >
                    {SHOWROOM_BRANCHES.map((branch) => (
                      <option key={branch} value={branch}>
                        📍 {branch}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Ngày Hẹn (*)</label>
                  <input
                    type="date"
                    required
                    min={todayStr}
                    value={appointmentDate}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-slate-800 font-semibold focus:outline-none focus:border-red-600"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1.5">Chọn Khung Giờ Hẹn (*)</label>
                  <div className="flex flex-wrap gap-2">
                    {TIME_SLOTS.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setAppointmentTime(slot)}
                        className={`px-4 py-2 rounded-xl font-black text-xs border transition ${
                          appointmentTime === slot
                            ? 'bg-slate-900 text-amber-400 border-slate-900 shadow'
                            : 'bg-slate-50 text-slate-700 border-slate-300 hover:border-slate-900'
                        }`}
                      >
                        ⏰ {slot}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Họ & Tên Khách Hàng (*)</label>
                  <input
                    type="text"
                    required
                    placeholder="Nguyễn Văn A"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-slate-800 font-semibold focus:outline-none focus:border-red-600"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Số Điện Thoại Liên Hệ (*)</label>
                  <input
                    type="text"
                    required
                    placeholder="0912345678"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-slate-800 font-semibold focus:outline-none focus:border-red-600"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Email (Để theo dõi lịch hẹn)</label>
                  <input
                    type="email"
                    placeholder="email@gmail.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-slate-800 font-semibold focus:outline-none focus:border-red-600"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Ghi Chú Thêm</label>
                  <input
                    type="text"
                    placeholder="Tình trạng xe hoặc yêu cầu riêng..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-slate-800 font-semibold focus:outline-none focus:border-red-600"
                  />
                </div>

                <div className="md:col-span-2 pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={submittingBooking}
                    className={`px-6 py-3 rounded-xl font-black text-xs uppercase tracking-wider text-white shadow-lg transition disabled:opacity-50 flex items-center gap-2 ${
                      bookingType === 'TEST_RIDE'
                        ? 'bg-blue-600 hover:bg-blue-700'
                        : 'bg-red-600 hover:bg-red-700'
                    }`}
                  >
                    <span>{bookingType === 'TEST_RIDE' ? '🏍️' : '📅'}</span>
                    <span>
                      {submittingBooking
                        ? 'ĐANG GỬI LỊCH HẸN...'
                        : bookingType === 'TEST_RIDE'
                          ? 'XÁC NHẬN ĐẶT LỊCH LÁI THỬ'
                          : 'XÁC NHẬN ĐẶT LỊCH BẢO DƯỠNG'}
                    </span>
                  </button>
                </div>
              </form>
            </div>

            {/* TRA CỨU & LỊCH HẸN CỦA TÔI */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                <div>
                  <h3 className="font-black text-slate-900 uppercase text-sm tracking-wide flex items-center gap-2">
                    <span>📋</span> LỊCH HẸN CỦA TÔI ({myAppointments.length})
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Theo dõi trạng thái xác nhận lịch bảo dưỡng & lái thử xe từ Showroom.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Tra cứu bằng SĐT hoặc Email..."
                    value={lookupKey}
                    onChange={(e) => setLookupKey(e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:border-blue-600 w-52"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const k = lookupKey.trim();
                      if (!k) return;
                      if (k.includes('@')) fetchMyAppointments(k, '');
                      else fetchMyAppointments('', k);
                    }}
                    className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition"
                  >
                    🔍 Tra cứu
                  </button>
                </div>
              </div>

              {myAppointments.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {myAppointments.map((apt, idx) => {
                    const st = (apt.status || 'pending').toLowerCase();
                    const meta = APPOINTMENT_STATUS_META[st] || APPOINTMENT_STATUS_META.pending;
                    const isTestRide = (apt.booking_type || '').toUpperCase() === 'TEST_RIDE';

                    return (
                      <div key={apt.appointment_id || idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono font-black text-slate-900">
                            #{apt.appointment_code}
                          </span>
                          <span className={`inline-flex items-center gap-1 whitespace-nowrap px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${meta.cls}`}>
                            {meta.label}
                          </span>
                        </div>
                        <p className="font-bold text-slate-900">
                          {isTestRide ? '🏍️ Lái thử:' : '🛠️ Dịch vụ:'} {apt.service_or_bike}
                        </p>
                        <p className="text-slate-600">
                          📅 {apt.appointment_date ? new Date(apt.appointment_date).toLocaleDateString('vi-VN') : ''} • ⏰ {apt.appointment_time}
                        </p>
                        <p className="text-slate-600">📍 {apt.showroom_branch}</p>
                        {st === 'pending' && (
                          <div className="pt-1 flex justify-end">
                            <button
                              type="button"
                              onClick={() => handleCancelMyAppointment(apt.appointment_id)}
                              className="text-red-600 hover:underline font-bold text-[11px]"
                            >
                              Hủy lịch hẹn này
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic text-center py-4">
                  Chưa có lịch hẹn nào. Hãy đặt lịch ở trên hoặc nhập SĐT/Email để tra cứu!
                </p>
              )}
            </div>

          </main>
        </div>

      </div>

    </div>
  );
}
