/**
 * Script: seed-from-mock.js
 * Mục đích: Nạp toàn bộ sản phẩm từ mockData vào CSDL PostgreSQL
 * Chạy bằng lệnh: node backend/seed-from-mock.js
 */

const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'quanlybanoto',
  password: '123456',
  port: 5432,
});

// ✅ Hàm chuyển chuỗi giá ĐÚNG cho định dạng Việt Nam: "166,190,000 đ" → 166190000
// Xóa TẤT CẢ ký tự không phải số (dấu phẩy hàng nghìn và chữ "đ")
const parsePrice = (val) => {
  if (!val) return 0;
  if (typeof val === 'number') return val;
  const cleaned = String(val).replace(/[^\d]/g, '');
  return parseInt(cleaned, 10) || 0;
};

// =====================================================================
// TOÀN BỘ DỮ LIỆU SẢN PHẨM TỪ mockData.js
// =====================================================================
const allMockProducts = [
  // --- XE MÁY HONDA ---
  {
    sku: 'HONDA-ADV350',
    name: 'Honda ADV350 Sport Tourer',
    category: 'XE MÁY',
    brand: 'Honda',
    price: '166.190.000 đ',
    img: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=600&q=80',
    origin: 'Nhật Bản (Nhập Ý)',
    warranty: '3 năm hoặc 30.000 km',
    description: 'Dòng xe tay ga Adventure phân khối lớn phong cách SUV, trang bị phuộc Showa hành trình dài, phanh ABS 2 kênh và điều khiển giọng nói HSTC.',
    stock: 10,
    specs: { 'Động cơ': 'eSP+ 1 xi lanh, SOHC 4 van, làm mát bằng dung dịch', 'Dung tích xi lanh': '330 cc', 'Công suất tối đa': '21.5 kW @ 7,500 vòng/phút', 'Dung tích cốp': '48 Lít (Đựng vừa 2 nón Fullface)', 'Trọng lượng': '186 kg' }
  },
  {
    sku: 'HONDA-SH350I',
    name: 'Honda SH350i Cao Cấp',
    category: 'XE MÁY',
    brand: 'Honda',
    price: '151,390,000 đ',
    img: 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=600&q=80',
    origin: 'Việt Nam (Linh kiện nhập Ý)',
    warranty: '3 năm hoặc 30.000 km',
    description: 'Xe tay ga hạng sang tối thượng với động cơ eSP+ 330cc mạnh mẽ, phanh ABS 2 kênh, điều hướng HSTC và kết nối Bluetooth My Honda+.',
    stock: 10,
    specs: { 'Động cơ': 'eSP+ 4 van, xi lanh đơn', 'Dung tích xi lanh': '329.6 cc', 'Công suất': '21.5 kW @ 7,500 vòng/phút', 'Trọng lượng': '172 kg' }
  },
  {
    sku: 'HONDA-SHMODE-125',
    name: 'Honda Sh mode 125',
    category: 'XE MÁY',
    brand: 'Honda',
    price: '57,328,363 đ',
    img: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=600&q=80',
    origin: 'Việt Nam',
    warranty: '3 năm hoặc 30.000 km',
    description: 'Thiết kế thời trang chuẩn châu Âu thanh lịch, trang bị khung dập eSAF nhẹ thế hệ mới, phanh ABS an toàn và hộc đồ phía trước trang bị cổng sạc USB.',
    stock: 10,
    specs: { 'Động cơ': 'eSP+ 4 van, 1 xi lanh', 'Dung tích xi lanh': '124.8 cc', 'Công suất tối đa': '8.2 kW @ 8,500 vòng/phút', 'Trọng lượng': '116 kg' }
  },
  {
    sku: 'HONDA-VARIO-160',
    name: 'Honda Vario 160',
    category: 'XE MÁY',
    brand: 'Honda',
    price: '56,690,000 đ',
    img: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=600&q=80',
    origin: 'Việt Nam (Lắp ráp chính hãng)',
    warranty: '3 năm hoặc 30.000 km',
    description: 'Xe tay ga thể thao hầm hố với động cơ eSP+ 160cc bứt tốc vượt trội, lốp xe bản lớn bám đường và phanh đĩa ABS trước.',
    stock: 10,
    specs: { 'Động cơ': 'eSP+ 4 van, 4 kỳ, xi lanh đơn', 'Dung tích xi lanh': '156.9 cc', 'Công suất tối đa': '11.3 kW @ 8,500 vòng/phút', 'Trọng lượng': '117 kg' }
  },
  {
    sku: 'HONDA-VARIO-125',
    name: 'Honda Vario 125',
    category: 'XE MÁY',
    brand: 'Honda',
    price: '41,913,818 đ',
    img: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=600&q=80',
    origin: 'Việt Nam',
    warranty: '3 năm hoặc 30.000 km',
    description: 'Thiết kế DNA thể thao góc cạnh, tiết kiệm nhiên liệu tối ưu với động cơ eSP 125cc, đồng hồ kỹ thuật số LCD và khóa Smartkey thông minh.',
    stock: 10,
    specs: { 'Động cơ': 'eSP 4 kỳ, xi lanh đơn', 'Dung tích xi lanh': '124.9 cc', 'Trọng lượng': '112 kg' }
  },
  {
    sku: 'HONDA-AB160',
    name: 'Honda Air Blade 160 / 125',
    category: 'XE MÁY',
    brand: 'Honda',
    price: '42,404,727 đ',
    img: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=600&q=80',
    origin: 'Việt Nam',
    warranty: '3 năm hoặc 30.000 km',
    description: 'Dòng xe tay ga thể thao huyền thoại quốc dân, trang bị động cơ eSP+ 4 van mạnh mẽ, hộc chứa đồ dung tích 23.2 lít trang bị cổng sạc tiện lợi.',
    stock: 10,
    specs: { 'Động cơ': 'eSP+ 4 van, 1 xi lanh', 'Dung tích xi lanh': '156.9 cc', 'Công suất': '11.2 kW @ 8,000 vòng/phút', 'Trọng lượng': '114 kg' }
  },
  {
    sku: 'HONDA-VISION-2026',
    name: 'Honda Vision 2026',
    category: 'XE MÁY',
    brand: 'Honda',
    price: '31,506,545 đ',
    img: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=600&q=80',
    origin: 'Việt Nam',
    warranty: '3 năm hoặc 30.000 km',
    description: 'Mẫu xe tay ga quốc dân nhỏ gọn hàng đầu Việt Nam, động cơ eSP thông minh 110cc siêu tiết kiệm nhiên liệu, trang bị khóa thông minh Smartkey.',
    stock: 10,
    specs: { 'Động cơ': 'eSP 4 kỳ, 1 xi lanh, làm mát bằng không khí', 'Dung tích xi lanh': '109.5 cc', 'Công suất tối đa': '6.59 kW @ 7,500 vòng/phút', 'Trọng lượng': '96 kg' }
  },
  {
    sku: 'HONDA-LEAD-ABS',
    name: 'Honda LEAD ABS',
    category: 'XE MÁY',
    brand: 'Honda',
    price: '39,753,818 đ',
    img: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=600&q=80',
    origin: 'Việt Nam',
    warranty: '3 năm hoặc 30.000 km',
    description: 'Xe tay ga cốp siêu rộng 37 lít cực kỳ tiện lợi cho gia đình, trang bị phanh chống bó cứng ABS an toàn và động cơ eSP+ 125cc hiện đại.',
    stock: 10,
    specs: { 'Động cơ': 'eSP+ 4 van, 1 xi lanh', 'Dung tích xi lanh': '124.8 cc', 'Dung tích cốp': '37 Lít', 'Trọng lượng': '113 kg' }
  },
  {
    sku: 'HONDA-WINNER-X',
    name: 'Honda Winner X 150 ABS',
    category: 'XE MÁY',
    brand: 'Honda',
    price: '46,160,000 đ',
    img: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=600&q=80',
    origin: 'Việt Nam',
    warranty: '3 năm hoặc 30.000 km',
    description: 'Xe côn tay thể thao 150cc mạnh mẽ vượt trội với bộ ly hợp hỗ trợ chống trượt 2 chiều A&S, xích có phốt bảo vệ O-ring và phanh đĩa ABS trước.',
    stock: 10,
    specs: { 'Động cơ': 'DOHC 150cc, 4 kỳ, xi lanh đơn', 'Công suất tối đa': '11.5 kW @ 9,000 vòng/phút', 'Hộp số': '6 cấp côn tay', 'Trọng lượng': '122 kg' }
  },
  {
    sku: 'HONDA-WAVE-ALPHA',
    name: 'Honda Wave Alpha 110',
    category: 'XE MÁY',
    brand: 'Honda',
    price: '17,850,000 đ',
    img: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=600&q=80',
    origin: 'Việt Nam',
    warranty: '3 năm hoặc 30.000 km',
    description: 'Xe số phổ thông bền bỉ vĩ đại, động cơ 110cc khỏe khoắn siêu tiết kiệm nhiên liệu chỉ 1.9L/100km, chi phí bảo dưỡng cực kỳ bình dân.',
    stock: 10,
    specs: { 'Động cơ': '4 kỳ, 1 xi lanh, làm mát bằng không khí', 'Dung tích xi lanh': '109.1 cc', 'Hộp số': '4 số tròn', 'Trọng lượng': '97 kg' }
  },
  {
    sku: 'HONDA-CBR650R',
    name: 'Honda CBR650R 2026',
    category: 'XE MÁY',
    brand: 'Honda',
    price: '254,000,000 đ',
    img: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=600&q=80',
    origin: 'Nhật Bản (Nhập Thái Lan)',
    warranty: '2 năm không giới hạn km',
    description: 'Xe môtô Sport-city tầm trung với động cơ 4 xi-lanh thẳng hàng uy lực, trang bị công nghệ HSTC và phuộc Showa SFF-BP.',
    stock: 8,
    specs: { 'Động cơ': '4 xi-lanh thẳng hàng, DOHC, 16 van', 'Dung tích xi lanh': '649 cc', 'Công suất tối đa': '70 kW @ 12,000 vòng/phút', 'Mô-men xoắn': '63 Nm @ 9,500 vòng/phút', 'Phanh': 'Đĩa kép 310mm 4 piston, ABS 2 kênh', 'Trọng lượng': '207 kg' }
  },
  {
    sku: 'HONDA-SH160I',
    name: 'Honda SH 160i Cao Cấp',
    category: 'XE MÁY',
    brand: 'Honda',
    price: '92,000,000 đ',
    img: 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=600&q=80',
    origin: 'Việt Nam',
    warranty: '3 năm hoặc 30.000 km',
    description: 'Xe tay ga cao cấp đẳng cấp quý ông với động cơ eSP+ 4 van, kết nối Bluetooth qua ứng dụng My Honda+.',
    stock: 10,
    specs: { 'Động cơ': 'eSP+ 4 van, xi lanh đơn', 'Dung tích xi lanh': '156.9 cc', 'Hệ thống phanh': 'ABS 2 kênh', 'Trọng lượng': '134 kg' }
  },
  // --- XE MÁY YAMAHA ---
  {
    sku: 'YAMAHA-SIRIUS-FI',
    name: 'Yamaha Sirius FI',
    category: 'XE MÁY',
    brand: 'Yamaha',
    price: '21,200,000 đ',
    img: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=600&q=80',
    origin: 'Việt Nam',
    warranty: '3 năm hoặc 30.000 km',
    description: 'Mẫu xe số huyền thoại bứt tốc mạnh mẽ, trang bị động cơ phun xăng điện tử FI 115cc siêu tiết kiệm xăng chỉ 1.57L/100km.',
    stock: 10,
    specs: { 'Động cơ': '4 thì, 2 van, SOHC, làm mát bằng không khí', 'Dung tích xi lanh': '114.9 cc', 'Công suất tối đa': '6.4 kW @ 7,000 vòng/phút', 'Trọng lượng': '99 kg' }
  },
  {
    sku: 'YAMAHA-EXCITER-155',
    name: 'Yamaha Exciter 155 VVA',
    category: 'XE MÁY',
    brand: 'Yamaha',
    price: '47,600,000 đ',
    img: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=600&q=80',
    origin: 'Việt Nam',
    warranty: '3 năm hoặc 30.000 km',
    description: 'Vua côn tay đường phố trang bị van biến thiên VVA 155cc, bộ ly hợp chống trượt Assist & Slipper clutch, chìa khóa thông minh Smartkey.',
    stock: 10,
    specs: { 'Động cơ': '4 thì, 4 van, SOHC, VVA làm mát dung dịch', 'Dung tích xi lanh': '155.1 cc', 'Công suất tối đa': '13.2 kW @ 9,500 vòng/phút', 'Trọng lượng': '121 kg' }
  },
  {
    sku: 'YAMAHA-JANUS-125',
    name: 'Yamaha Janus 125',
    category: 'XE MÁY',
    brand: 'Yamaha',
    price: '29,000,000 đ',
    img: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=600&q=80',
    origin: 'Việt Nam',
    warranty: '3 năm hoặc 30.000 km',
    description: 'Mẫu xe tay ga nhỏ gọn thời trang trẻ trung dành cho sinh viên và giới trẻ, động cơ Blue Core 125cc vận hành mượt mà êm ái.',
    stock: 10,
    specs: { 'Động cơ': 'Blue Core 4 thì, SOHC, làm mát bằng không khí', 'Dung tích xi lanh': '125 cc', 'Công suất tối đa': '7.0 kW @ 8,000 vòng/phút', 'Trọng lượng': '99 kg' }
  },
  {
    sku: 'YAMAHA-GRANDE-HYBRID',
    name: 'Yamaha Grande Hybrid',
    category: 'XE MÁY',
    brand: 'Yamaha',
    price: '49,000,000 đ',
    img: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=600&q=80',
    origin: 'Việt Nam',
    warranty: '3 năm hoặc 30.000 km',
    description: 'Mẫu xe tay ga tiết kiệm nhiên liệu số 1 Việt Nam với động cơ Blue Core Hybrid trợ lực điện, hệ thống phanh ABS và cốp 27L rộng rãi.',
    stock: 10,
    specs: { 'Động cơ': 'Blue Core Hybrid 125cc + Trợ lực điện', 'Dung tích xi lanh': '124.9 cc', 'Công suất tối đa': '6.0 kW @ 6,500 vòng/phút', 'Trọng lượng': '101 kg' }
  },
  {
    sku: 'YAMAHA-NVX-155',
    name: 'Yamaha NVX 155 VVA',
    category: 'XE MÁY',
    brand: 'Yamaha',
    price: '55,300,000 đ',
    img: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=600&q=80',
    origin: 'Việt Nam',
    warranty: '3 năm hoặc 30.000 km',
    description: 'Xe tay ga thể thao nam tính cỡ lớn với động cơ Blue Core VVA 155cc mạnh mẽ, phanh ABS, phuộc sau bình dầu chồ chống xóc êm ái.',
    stock: 10,
    specs: { 'Động cơ': 'Blue Core 155cc, VVA 4 van, làm mát dung dịch', 'Dung tích xi lanh': '155.1 cc', 'Công suất tối đa': '11.3 kW @ 8,000 vòng/phút', 'Trọng lượng': '125 kg' }
  },
  // --- XE MÁY VESPA ---
  {
    sku: 'VESPA-SPRINT-125',
    name: 'Vespa Sprint 125',
    category: 'XE MÁY',
    brand: 'Vespa',
    price: '82,500,000 đ',
    img: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=600&q=80',
    origin: 'Ý (Assembly Việt Nam)',
    warranty: '3 năm hoặc 30.000 km',
    description: 'Thiết kế đèn pha vuông thể thao đặc trưng, động cơ i-Get 125cc thế hệ mới vận hành linh hoạt và siêu êm ái trên phố.',
    stock: 10,
    specs: { 'Động cơ': 'i-Get 4 kỳ, 3 van, xi lanh đơn', 'Dung tích xi lanh': '124.5 cc', 'Trọng lượng': '120 kg' }
  },
  {
    sku: 'VESPA-SPRINT-S-125',
    name: 'Vespa Sprint S 125',
    category: 'XE MÁY',
    brand: 'Vespa',
    price: '84,800,000 đ',
    img: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=600&q=80',
    origin: 'Ý (Assembly Việt Nam)',
    warranty: '3 năm hoặc 30.000 km',
    description: 'Phiên bản Sprint S cá tính với tem sơn thể thao màu đỏ nổi bật, mâm xe đúc đen nhám và phanh ABS cực kỳ an toàn.',
    stock: 10,
    specs: { 'Động cơ': 'i-Get 4 kỳ, 3 van, xi lanh đơn', 'Dung tích xi lanh': '124.5 cc', 'Trọng lượng': '120 kg' }
  },
  {
    sku: 'VESPA-GTV-300',
    name: 'Vespa GTV 300 HPE',
    category: 'XE MÁY',
    brand: 'Vespa',
    price: '159,800,000 đ',
    img: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=600&q=80',
    origin: 'Nhập khẩu Ý',
    warranty: '3 năm hoặc 30.000 km',
    description: 'Dòng xe Maxi-scooter thể thao phân khối lớn thiết kế đèn pha gắn vè độc đáo, trang bị động cơ 300 HPE mạnh mẽ nhất lịch sử Vespa.',
    stock: 5,
    specs: { 'Động cơ': '300 HPE 4 kỳ, 4 van, xi lanh đơn', 'Dung tích xi lanh': '278 cc', 'Công suất tối đa': '17.5 kW @ 8,250 vòng/phút', 'Trọng lượng': '163 kg' }
  },
  {
    sku: 'VESPA-GTS-300',
    name: 'Vespa GTS 300 Super Tech',
    category: 'XE MÁY',
    brand: 'Vespa',
    price: '158,600,000 đ',
    img: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=600&q=80',
    origin: 'Nhập khẩu Ý',
    warranty: '3 năm hoặc 30.000 km',
    description: 'Xe tay ga Touring cỡ lớn tích hợp màn hình màu TFT 4.3 inch kết nối điện thoại thông minh qua ứng dụng Vespa MIA, động cơ 300 HPE bứt tốc cực êm.',
    stock: 5,
    specs: { 'Động cơ': '300 HPE 4 van làm mát bằng dung dịch', 'Dung tích xi lanh': '278 cc', 'Công suất tối đa': '17.5 kW @ 8,250 vòng/phút', 'Trọng lượng': '160 kg' }
  },
  {
    sku: 'VESPA-SPRINT-80TH',
    name: 'Vespa Sprint 80th Anniversary',
    category: 'XE MÁY',
    brand: 'Vespa',
    price: '82,500,000 đ',
    img: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=600&q=80',
    origin: 'Ý (Assembly Việt Nam)',
    warranty: '3 năm hoặc 30.000 km',
    description: 'Phiên bản kỷ niệm 80 năm thiết kế sang trọng thanh lịch, động cơ i-Get 125cc thế hệ mới tiết kiệm nhiên liệu tối ưu.',
    stock: 5,
    specs: { 'Động cơ': 'i-Get 4 kỳ, 3 van, xi lanh đơn', 'Dung tích xi lanh': '124.5 cc', 'Công suất tối đa': '7.9 kW @ 7,700 vòng/phút', 'Hệ thống phanh': 'ABS đĩa trước, tang trống sau', 'Dung tích bình xăng': '7.0 Lít', 'Trọng lượng': '120 kg' }
  },
  // --- XE MÁY SUZUKI ---
  {
    sku: 'SUZUKI-ADDRESS-110',
    name: 'Suzuki Address 110 Fi',
    category: 'XE MÁY',
    brand: 'Suzuki',
    price: '28,290,000 đ',
    img: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=600&q=80',
    origin: 'Việt Nam',
    warranty: '3 năm hoặc 30.000 km',
    description: 'Mẫu xe tay ga đô thị nhỏ gọn trang bị công nghệ động cơ SEP tiết kiệm nhiên liệu tối đa, cốp chứa đồ rộng 20.6 lít tiện lợi.',
    stock: 10,
    specs: { 'Động cơ': 'SEP 4 thì, 1 xi lanh, làm mát bằng không khí', 'Dung tích xi lanh': '113 cc', 'Công suất tối đa': '6.7 kW @ 8,000 vòng/phút', 'Trọng lượng': '97 kg' }
  },
  {
    sku: 'SUZUKI-BURGMAN-125',
    name: 'Suzuki Burgman Street 125',
    category: 'XE MÁY',
    brand: 'Suzuki',
    price: '48,600,000 đ',
    img: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=600&q=80',
    origin: 'Nhập khẩu Ấn Độ',
    warranty: '3 năm hoặc 30.000 km',
    description: 'Dòng xe tay ga phong cách Maxi-scooter sang trọng châu Âu với tư thế ngồi thoải mái đường dài, trang bị đồng hồ full LCD và cổng sạc USB.',
    stock: 10,
    specs: { 'Động cơ': 'SEP 4 thì, 2 van, SOHC 125cc', 'Dung tích xi lanh': '124 cc', 'Công suất tối đa': '6.4 kW @ 6,750 vòng/phút', 'Trọng lượng': '110 kg' }
  },
  {
    sku: 'SUZUKI-RAIDER-150',
    name: 'Suzuki Raider R150 Fi',
    category: 'XE MÁY',
    brand: 'Suzuki',
    price: '50,990,000 đ',
    img: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=600&q=80',
    origin: 'Việt Nam',
    warranty: '3 năm hoặc 30.000 km',
    description: 'Vua tốc độ phân khúc Underbone 150cc với động cơ DOHC 4 van cho công suất tối đa 18.5 mã lực cực kỳ mãnh liệt.',
    stock: 10,
    specs: { 'Động cơ': 'DOHC 4 thì, 4 van, 1 xi lanh', 'Dung tích xi lanh': '147.3 cc', 'Công suất tối đa': '13.6 kW (18.5 HP) @ 10,000 vòng/phút', 'Trọng lượng': '109 kg' }
  },
  {
    sku: 'SUZUKI-SATRIA-150',
    name: 'Suzuki Satria F150 Fi',
    category: 'XE MÁY',
    brand: 'Suzuki',
    price: '53,490,000 đ',
    img: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=600&q=80',
    origin: 'Nhập khẩu nguyên chiếc Indonesia',
    warranty: '3 năm hoặc 30.000 km',
    description: 'Dòng xe côn tay Hyper Underbone thể thao tốc độ cao nhập khẩu Indonesia, kiểu dáng thuôn gọn lướt gió xé không khí.',
    stock: 10,
    specs: { 'Động cơ': 'DOHC 4 van 150cc làm mát dung dịch', 'Dung tích xi lanh': '147.3 cc', 'Công suất tối đa': '13.6 kW @ 10,000 vòng/phút', 'Trọng lượng': '110 kg' }
  },
  {
    sku: 'SUZUKI-VSTROM-250',
    name: 'Suzuki V-Strom 250SX',
    category: 'XE MÁY',
    brand: 'Suzuki',
    price: '132,900,000 đ',
    img: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=600&q=80',
    origin: 'Nhập khẩu Ấn Độ',
    warranty: '3 năm hoặc 30.000 km',
    description: 'Xe môtô Adventure địa hình phượt đường xa chuyên nghiệp, trang bị phuộc gầm cao 205mm, bánh trước 19 inch bám đường vượt địa hình xấu.',
    stock: 8,
    specs: { 'Động cơ': 'SEP 249cc 1 xi lanh, SOCS làm mát bằng dầu', 'Dung tích xi lanh': '249 cc', 'Công suất tối đa': '19.5 kW @ 9,300 vòng/phút', 'Trọng lượng': '167 kg' }
  },
  // --- PHỤ TÙNG ---
  {
    sku: 'KN-204',
    name: 'Lọc Dầu Nhớt K&N KN-204 Môtô',
    category: 'PHỤ TÙNG',
    brand: 'K&N',
    price: '380,000 đ',
    img: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=600&q=80',
    origin: 'Mỹ (USA)',
    warranty: '12 tháng chính hãng',
    description: 'Lọc dầu hiệu năng cao K&N KN-204 với lõi lọc sợi tổng hợp cao cấp giúp lọc sạch 99% cặn bẩn, chịu áp suất dầu cực lớn cho môtô phân khối lớn.',
    stock: 25,
    specs: { 'Mã OEM': 'KN-204 / KN-2041', 'Chất liệu': 'Lõi sợi tổng hợp dung tích cao + Đầu đai 17mm', 'Tính năng': 'Tháo lắp nhanh bằng cờ lê 17mm, van chống chảy ngược', 'Trọng lượng': '220 g' }
  },
  {
    sku: 'BRE-19RCS',
    name: 'Tay Phanh Cùm Dầu Brembo 19RCS Corsa Corta',
    category: 'PHỤ TÙNG',
    brand: 'Brembo',
    price: '9,850,000 đ',
    img: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=600&q=80',
    origin: 'Ý (Italy)',
    warranty: '24 tháng Brembo Chính Hãng',
    description: 'Cùm thắng đỉnh cao cho xe PKL với 3 chế độ phản hồi phanh (Normal - Sport - Race), piston 19mm cho lực phanh nhạy bén tuyệt đối.',
    stock: 15,
    specs: { 'Đường kính Piston': '19 mm', 'Khoảng cách tâm': '18-20 mm (RCS điều chỉnh)', 'Chất liệu': 'Nhôm nguyên khối CNC phủ Anodized', 'Trọng lượng': '350 g' }
  },
  {
    sku: 'AKR-EVO-SLIPON',
    name: 'Pô Độ Akrapovic Carbon Slip-On R3 / MT-03',
    category: 'PHỤ TÙNG',
    brand: 'Akrapovic',
    price: '14,200,000 đ',
    img: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=600&q=80',
    origin: 'Slovenia (Châu Âu)',
    warranty: '12 tháng chính hãng',
    description: 'Ống xả Akrapovic lon carbon siêu nhẹ, tăng công suất thêm 2.5 HP và mô-men xoắn, âm thanh trầm ấm uy lực đặc trưng Akrapovic.',
    stock: 20,
    specs: { 'Vật liệu lon': 'Carbon Fiber chịu nhiệt cao', 'Vật liệu cổ pô': 'Titanium / Inox 304', 'Tăng công suất': '+2.5 HP @ 10,700 RPM', 'Giảm trọng lượng': '-3.2 kg so với lon zin' }
  },
  {
    sku: 'DID-520VX3',
    name: 'Bộ Nhông Sên Dĩa D.I.D 520VX3 Phốt Vàng Gold',
    category: 'PHỤ TÙNG',
    brand: 'D.I.D',
    price: '2,650,000 đ',
    img: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=600&q=80',
    origin: 'Nhật Bản (Japan)',
    warranty: '12 tháng hoặc 15.000 km',
    description: 'Sên tải phốt cao su X-Ring giữ mỡ bôi trơn tối đa, vận hành êm ái, tuổi thọ gấp 1.5 lần sên thường, mạ màu vàng Gold sang trọng.',
    stock: 30,
    specs: { 'Chuẩn sên': '520 VX3 (X-Ring)', 'Số mắt sên': '120 L', 'Chất liệu dĩa': 'Thép hợp kim Carbon C49 chịu lực', 'Trọng lượng': '1.8 kg' }
  },
  // --- PHỤ KIỆN ---
  {
    sku: 'AGV-K6S',
    name: 'Mũ Bảo Hiểm Fullface AGV K6 S E2206 Matt Black',
    category: 'PHỤ KIỆN',
    brand: 'AGV',
    price: '12,500,000 đ',
    img: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=600&q=80',
    origin: 'Ý (Italy)',
    warranty: '3 năm AGV Global Warranty',
    description: 'Nón bảo hiểm cao cấp nhất phân đoạn Road với vỏ sợi Carbon-Aramid siêu nhẹ 1.255g, đạt chuẩn an toàn khắt khe ECE 22.06.',
    stock: 15,
    specs: { 'Chất liệu vỏ': 'Sợi Carbon & Aramid', 'Trọng lượng': '1,255g (+/- 50g)', 'Tiêu chuẩn an toàn': 'ECE 22.06 & DOT', 'Kính chắn': 'Kính trong suốt chống trầy + Tặng Pinlock 120 MaxVision' }
  },
  {
    sku: 'GIVI-TRK52B',
    name: 'Thùng Sau Môtô Givi Trekker Outback 52 Lít Nhôm Đen',
    category: 'PHỤ KIỆN',
    brand: 'GIVI',
    price: '8,900,000 đ',
    img: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=600&q=80',
    origin: 'Ý (Nhập Malaysia)',
    warranty: '2 năm chính hãng Givi',
    description: 'Thùng nhôm cao cấp dung tích lớn 52L đựng vừa 2 nón fullface, chống nước tuyệt đối 100%, khóa Monokey an toàn.',
    stock: 12,
    specs: { 'Dung tích': '52 Lít', 'Kích thước': '600 x 460 x 315 mm', 'Chất liệu': 'Nhôm tấm 1.5mm sơn tĩnh điện đen', 'Tải trọng': '10 kg' }
  },

  // --- XE MÁY DUCATI (Thêm mới - chỉ cập nhật specs, ảnh giữ nguyên từ Admin) ---
  {
    sku: 'Scrambler Icon 803',
    name: 'Ducati Scrambler Icon',
    category: 'XE MÁY',
    brand: 'Ducati',
    price: '324,000,000 đ',
    img: '',
    origin: 'Nhật Bản (Nhập Ý)',
    warranty: '2 năm chính hãng',
    description: 'Ducati Scrambler Icon – biểu tượng phong cách retro-modern với động cơ L-twin 803cc mạnh mẽ, thiết kế cổ điển pha lẫn hiện đại.',
    stock: 5,
    specs: {
      'Động cơ': 'Desmodromic L-twin, 2 xi lanh, 4 van/xi lanh, làm mát bằng không khí',
      'Dung tích xi lanh': '803 cc',
      'Đường kính x Hành trình': '88 x 66 mm',
      'Tỉ số nén': '11 : 1',
      'Công suất tối đa': '73 PS @ 8.250 vòng/phút',
      'Mô-men xoắn tối đa': '67 Nm @ 5.750 vòng/phút',
      'Hộp số': '6 cấp',
      'Chiều dài x Rộng x Cao': '2.190 x 820 x 1.130 mm',
      'Chiều cao yên': '790 mm',
      'Khoảng cách trục': '1.445 mm',
      'Khối lượng không tải': '189 kg',
      'Dung tích bình xăng': '15 lít',
      'Phuộc trước': 'Kayaba 41 mm, hành trình 150 mm',
      'Phuộc sau': 'Kayaba monoshock, hành trình 150 mm',
      'Phanh trước': 'Đĩa đơn 330 mm, kẹp Brembo 4 piston, ABS',
      'Phanh sau': 'Đĩa đơn 245 mm, kẹp 1 piston, ABS',
      'Lốp trước': '110/80 R18',
      'Lốp sau': '180/55 R17',
    }
  },
  {
    sku: 'Monster 937',
    name: 'Ducati Monster',
    category: 'XE MÁY',
    brand: 'Ducati',
    price: '439,000,000 đ',
    img: '',
    origin: 'Nhật Bản (Nhập Ý)',
    warranty: '2 năm chính hãng',
    description: 'Ducati Monster 937 – naked bike biểu tượng thế giới, động cơ L-twin 937cc Testastretta 11° mạnh mẽ, khung monocoque tiên tiến siêu nhẹ.',
    stock: 5,
    specs: {
      'Động cơ': 'Testastretta 11°, L-twin 2 xi lanh, 4 van/xi lanh, làm mát bằng chất lỏng',
      'Dung tích xi lanh': '937 cc',
      'Đường kính x Hành trình': '94 x 67,5 mm',
      'Tỉ số nén': '13,3 : 1',
      'Công suất tối đa': '111 PS @ 9.250 vòng/phút',
      'Mô-men xoắn tối đa': '93 Nm @ 6.500 vòng/phút',
      'Hộp số': '6 cấp + Quick Shifter lên/xuống (tùy chọn)',
      'Chiều dài x Rộng x Cao': '2.188 x 845 x 1.090 mm',
      'Chiều cao yên': '820 mm',
      'Khoảng cách trục': '1.474 mm',
      'Khối lượng không tải': '188 kg',
      'Dung tích bình xăng': '14 lít',
      'Phuộc trước': 'Showa 43 mm BFF (Big Piston Fork), hành trình 130 mm',
      'Phuộc sau': 'Sachs monoshock, hành trình 130 mm',
      'Phanh trước': 'Đĩa đôi 320 mm, kẹp Brembo M4.32 4 piston, Cornering ABS',
      'Phanh sau': 'Đĩa đơn 245 mm, kẹp 2 piston, Cornering ABS',
      'Lốp trước': '120/70 ZR17',
      'Lốp sau': '180/55 ZR17',
      'Hệ thống điện tử': 'Cornering ABS, DTC (Traction Control), DWC (Wheelie Control), 3 chế độ lái',
      'Màn hình': 'TFT màu 4,3 inch',
    }
  },

  // --- XE MÁY KAWASAKI ---
  {
    sku: 'Ninja 650',
    name: 'Kawasaki Ninja 650',
    category: 'XE MÁY',
    brand: 'Kawasaki',
    price: '210,000,000 đ',
    img: '',
    origin: 'Nhật Bản',
    warranty: '2 năm chính hãng',
    description: 'Kawasaki Ninja 650 – sportbike 2 xi lanh song song đa năng, cân bằng hoàn hảo giữa hiệu suất và thoải mái hàng ngày.',
    stock: 5,
    specs: {
      'Động cơ': '2 xi lanh song song, 4 thì, DOHC 8 van, làm mát bằng dung dịch',
      'Dung tích xi lanh': '649 cc',
      'Đường kính x Hành trình': '83 x 60 mm',
      'Tỉ số nén': '10,8 : 1',
      'Công suất tối đa': '68 PS @ 8.000 vòng/phút',
      'Mô-men xoắn tối đa': '64 Nm @ 6.700 vòng/phút',
      'Hộp số': '6 cấp',
      'Chiều dài x Rộng x Cao': '2.055 x 740 x 1.145 mm',
      'Chiều cao yên': '790 mm',
      'Khoảng cách trục': '1.410 mm',
      'Khối lượng không tải': '193 kg',
      'Dung tích bình xăng': '15 lít',
      'Phuộc trước': 'Ống lồng telescopic 41 mm, hành trình 120 mm',
      'Phuộc sau': 'Đơn giảm chấn, hành trình 130 mm',
      'Phanh trước': 'Đĩa đôi 300 mm, kẹp 2 piston, ABS',
      'Phanh sau': 'Đĩa đơn 220 mm, kẹp 1 piston, ABS',
      'Lốp trước': '120/70 ZR17',
      'Lốp sau': '160/60 ZR17',
      'Hệ thống an toàn': 'ABS 2 kênh',
    }
  },
  {
    sku: 'Z650',
    name: 'Kawasaki Z650',
    category: 'XE MÁY',
    brand: 'Kawasaki',
    price: '199,000,000 đ',
    img: '',
    origin: 'Nhật Bản',
    warranty: '2 năm chính hãng',
    description: 'Kawasaki Z650 – naked bike Sugomi đỉnh cao với diện mạo hầm hố táo bạo, động cơ 2 xi lanh 649cc mạnh mẽ nhưng dễ điều khiển.',
    stock: 5,
    specs: {
      'Động cơ': '2 xi lanh song song, 4 thì, DOHC 8 van, làm mát bằng dung dịch',
      'Dung tích xi lanh': '649 cc',
      'Đường kính x Hành trình': '83 x 60 mm',
      'Tỉ số nén': '10,8 : 1',
      'Công suất tối đa': '68 PS @ 8.000 vòng/phút',
      'Mô-men xoắn tối đa': '64 Nm @ 6.700 vòng/phút',
      'Hộp số': '6 cấp',
      'Chiều dài x Rộng x Cao': '2.015 x 785 x 1.065 mm',
      'Chiều cao yên': '790 mm',
      'Khoảng cách trục': '1.410 mm',
      'Khối lượng không tải': '187 kg',
      'Dung tích bình xăng': '15 lít',
      'Phuộc trước': 'Ống lồng telescopic đảo ngược 41 mm, hành trình 120 mm',
      'Phuộc sau': 'Đơn giảm chấn hành trình 130 mm',
      'Phanh trước': 'Đĩa đôi 300 mm, kẹp 2 piston, ABS',
      'Phanh sau': 'Đĩa đơn 220 mm, kẹp 1 piston, ABS',
      'Lốp trước': '120/70 ZR17',
      'Lốp sau': '160/60 ZR17',
      'Hệ thống an toàn': 'ABS 2 kênh',
    }
  },

  // --- XE MÁY PIAGGIO ---
  {
    sku: 'LIBERTY-S-125',
    name: 'Piaggio Liberty S 125',
    category: 'XE MÁY',
    brand: 'Piaggio',
    price: '57,700,000 đ',
    img: '',
    origin: 'Nhật Bản',
    warranty: '2 năm chính hãng Piaggio',
    description: 'Piaggio Liberty S 125 – xe tay ga phong cách thể thao trẻ trung, động cơ i-Get 125cc tiết kiệm nhiên liệu, thiết kế hiện đại cuốn hút.',
    stock: 8,
    specs: {
      'Động cơ': 'i-Get 4 thì, 3 van, xi lanh đơn, làm mát bằng không khí + dầu',
      'Dung tích xi lanh': '124,45 cc',
      'Đường kính x Hành trình': '57 x 48,6 mm',
      'Tỉ số nén': '11,5 : 1',
      'Công suất tối đa': '7,4 kW @ 7.500 vòng/phút',
      'Mô-men xoắn tối đa': '10,3 Nm @ 5.500 vòng/phút',
      'Hộp số': 'CVT tự động',
      'Chiều dài x Rộng x Cao': '1.925 x 720 x 1.100 mm',
      'Chiều cao yên': '790 mm',
      'Khoảng cách trục': '1.323 mm',
      'Khối lượng không tải': '111 kg',
      'Dung tích bình xăng': '8,5 lít',
      'Phuộc trước': 'Đơn, thanh dài',
      'Phuộc sau': 'Đôi, lò xo trụ',
      'Phanh trước': 'Đĩa 220 mm',
      'Phanh sau': 'Trống 140 mm',
      'Lốp trước': '110/70 - 13',
      'Lốp sau': '120/70 - 13',
    }
  }
];

async function seedProducts() {
  console.log('🚀 Bắt đầu nạp / đồng bộ dữ liệu mockData vào PostgreSQL...\n');

  let inserted = 0;
  let updated = 0;
  let errors = 0;

  for (const p of allMockProducts) {
    const numericPrice = parsePrice(p.price);
    try {
      // Nếu đã tồn tại → UPDATE lại giá + thông tin (upsert)
      const existing = await pool.query('SELECT product_id FROM products WHERE sku = $1', [p.sku]);

      if (existing.rows.length > 0) {
        // 🔒 KHÔNG ghi đè cột `img` — giữ nguyên ảnh đã được cập nhật qua Admin
        await pool.query(
          `UPDATE products
           SET name = $1, product_name = $1, category = $2, brand = $3,
               price = $4, origin = $5, warranty = $6,
               description = $7, stock = $8, specs = $9
           WHERE sku = $10`,
          [
            p.name,
            p.category,
            p.brand,
            numericPrice,
            p.origin,
            p.warranty,
            p.description,
            p.stock || 10,
            JSON.stringify(p.specs || {}),
            p.sku
          ]
        );
        console.log(`🔄 Cập nhật: ${p.name} [${p.sku}] → ${numericPrice.toLocaleString('vi-VN')} đ`);
        updated++;
      } else {
        await pool.query(
          `INSERT INTO products (sku, name, product_name, category, brand, price, img, origin, warranty, description, stock, specs)
           VALUES ($1, $2, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
          [
            p.sku,
            p.name,
            p.category,
            p.brand,
            numericPrice,
            p.img,
            p.origin,
            p.warranty,
            p.description,
            p.stock || 10,
            JSON.stringify(p.specs || {})
          ]
        );
        console.log(`✅ Thêm mới: ${p.name} [${p.sku}] - ${p.category}`);
        inserted++;
      }
    } catch (err) {
      console.error(`❌ Lỗi với ${p.name}:`, err.message);
      errors++;
    }
  }

  console.log(`\n========================================`);
  console.log(`✅ Hoàn tất! Thêm mới: ${inserted} | Cập nhật: ${updated} | Lỗi: ${errors}`);
  console.log(`========================================`);
  await pool.end();
}

seedProducts();
