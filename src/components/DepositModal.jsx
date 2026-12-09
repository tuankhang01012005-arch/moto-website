import React, { useState, useEffect } from 'react';
import { showToast } from '../utils/toast';
import { getAuthHeaders, apiUrl } from '../utils/authFetch';

export default function DepositModal({ isOpen, onClose, bike, currentUser, onRefreshOrders }) {
  const [step, setStep] = useState(1); // 1: Điền thông tin cọc, 2: Quét mã QR, 3: Thành công
  const [showroomId, setShowroomId] = useState(1);
  const [loading, setLoading] = useState(false);
  const [createdOrderCode, setCreatedOrderCode] = useState('');

  // 📝 STATE BỔ SUNG FORM THÔNG TIN KHÁCH HÀNG
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');

  // Tự động khởi tạo mã đơn và tự động điền sẵn thông tin User khi mở Modal
  useEffect(() => {
    if (isOpen) {
      const randomCode = 'DC' + Math.floor(100000 + Math.random() * 900000);
      setCreatedOrderCode(randomCode);
      setStep(1);

      // Tự động điền dữ liệu người dùng đang đăng nhập
      if (currentUser) {
        setFullName(currentUser.full_name || currentUser.fullName || '');
        setPhone(currentUser.phone || '');
        setEmail(currentUser.email || '');
      }
    }
  }, [isOpen, currentUser]);

  if (!isOpen || !bike) return null;

  // Xử lý chuyển sang Bước 2 (Quét mã QR)
  const handleNextToQR = (e) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) {
      showToast('Vui lòng điền đầy đủ Họ tên và Số điện thoại!', 'warning');
      return;
    }
    setStep(2);
  };

  // 🔴 HÀM XÁC NHẬN THANH TOÁN CỌC (Hỗ trợ cả khách vãng lai & có tài khoản)
  const handleConfirmPayment = async () => {
    setLoading(true);

    const parsePrice = (str) => parseInt(String(str || '0').replace(/[^\d]/g, ''), 10) || 0;
    const numericPrice = bike.numericPrice || parsePrice(bike.price) || 85000000;

    const depositPayload = {
      userId: currentUser?.user_id || null,          // Nếu không đăng nhập, CSDL tự tìm/tạo user từ email/SĐT
      productId: bike.product_id || bike.id || 1,
      productName: bike.name,
      productPrice: numericPrice,
      depositAmount: 5000000,               // Mặc định cọc 5 triệu
      showroomId: Number(showroomId),
      orderCode: createdOrderCode,
      // Gửi kèm các thông tin người đặt cọc
      customerName: fullName,
      customerPhone: phone,
      customerEmail: email,
      note: note
    };

    try {
      const res = await fetch(apiUrl('/api/orders/deposit'), {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(depositPayload)
      });

      const data = await res.json();

      if (data.success) {
        const newDepositOrderObj = {
          order_code: createdOrderCode,
          customer_name: fullName,
          customer_phone: phone,
          customer_email: email,
          deposit_amount: 5000000,
          total_amount: numericPrice,
          order_type: 'DEPOSIT',
          status: 'deposited',
          created_at: new Date().toISOString(),
          items: [{ product_name: bike.name, unit_price: numericPrice, quantity: 1 }]
        };
        if (onRefreshOrders) {
          await onRefreshOrders(newDepositOrderObj);
        }
        setStep(3); // Chuyển sang màn hình Đặt cọc thành công
        showToast('Đặt cọc thành công!', 'success');
      } else {
        showToast("Đặt cọc thất bại: " + data.error, "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Không thể kết nối tới Server Backend!", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl relative overflow-hidden max-h-[90vh] flex flex-col">
        
        {/* Nút đóng Modal */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 font-bold text-xl z-10"
        >
          ✕
        </button>

        {/* BƯỚC 1: ĐIỀN FORM THÔNG TIN & XÁC NHẬN CỌC */}
        {step === 1 && (
          <form onSubmit={handleNextToQR} className="overflow-y-auto pr-1 space-y-4">
            <h2 className="text-xl font-bold text-slate-800 text-center">
              🏍️ Đặt Cọc Xe Trực Tuyến
            </h2>

            {/* Khung xem nhanh giá & xe */}
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-sm">
              <p className="font-bold text-slate-800 text-base">{bike.name}</p>
              <p className="text-xs text-slate-500">Mã đơn cọc: <span className="font-mono font-bold text-blue-600">{createdOrderCode}</span></p>
              <div className="mt-2 space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600">Giá niêm yết:</span>
                  <span className="font-bold">{bike.price}</span>
                </div>
                <div className="flex justify-between text-red-600 font-bold text-base">
                  <span>Số tiền cọc trước:</span>
                  <span>5,000,000 đ</span>
                </div>
              </div>
            </div>

            {/* 📍 FORM THÔNG TIN KHÁCH HÀNG MỚI ĐƯỢC BỔ SUNG */}
            <div className="space-y-3">
              <h3 className="font-bold text-slate-700 text-xs uppercase tracking-wider border-b pb-1">
                📋 Thông tin người đặt cọc
              </h3>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Họ và tên <span className="text-red-500">*</span>
                  </label>
                  <input 
                    type="text" 
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Số điện thoại <span className="text-red-500">*</span>
                  </label>
                  <input 
                    type="tel" 
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0901234567"
                    className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Email nhận xác nhận
                </label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@gmail.com"
                  className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Chọn Showroom nhận xe <span className="text-red-500">*</span>
                </label>
                <select 
                  value={showroomId} 
                  onChange={(e) => setShowroomId(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-red-500 outline-none bg-white"
                >
                  <option value={1}>Showroom Cần Thơ 1 - 123 Nguyễn Văn Cừ</option>
                  <option value={2}>Showroom TP.HCM - 456 Lê Hồng Phong</option>
                  <option value={3}>Showroom Hà Nội - 789 Giải Phóng</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Ghi chú thêm (Màu xe, yêu cầu nhận xe)
                </label>
                <textarea 
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ví dụ: Lấy xe màu đỏ, nhận xe vào cuối tuần..."
                  className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl transition mt-2"
            >
              Tiếp tục Thanh toán Cọc (5.000.000 đ)
            </button>
          </form>
        )}

        {/* BƯỚC 2: MÀN HÌNH MÃ QR CHUYỂN KHOẢN */}
        {step === 2 && (
          <div className="text-center py-2">
            <h3 className="font-bold text-lg text-slate-800 mb-1">Quét mã QR để đặt cọc</h3>
            <p className="text-xs text-slate-500 mb-3">Chuyển khoản <b>5.000.000 đ</b> cho đơn cọc <b>#{createdOrderCode}</b></p>
            
            <div className="bg-slate-100 p-3 rounded-xl inline-block border mb-3">
              <img 
                src={`https://img.vietqr.io/image/MB-0333333333-compact2.png?amount=5000000&addInfo=${createdOrderCode}&accountName=SHOWROOM%20MOTO`}
                alt="QR Payment"
                className="w-52 h-52 mx-auto object-contain rounded-lg"
              />
            </div>

            <div className="text-left bg-slate-50 p-2.5 rounded-lg text-xs space-y-1 mb-4 border">
              <p>• <b>Khách hàng:</b> {fullName} ({phone})</p>
              <p>• <b>Nơi nhận xe:</b> Showroom {showroomId}</p>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-1/3 bg-slate-200 hover:bg-slate-300 font-semibold py-2.5 rounded-xl text-xs"
              >
                Sửa thông tin
              </button>
              <button
                type="button"
                onClick={handleConfirmPayment}
                disabled={loading}
                className="w-2/3 bg-green-600 hover:bg-green-700 text-white font-bold py-2.5 rounded-xl text-xs transition"
              >
                {loading ? 'Đang gửi...' : 'Tôi đã chuyển khoản'}
              </button>
            </div>
          </div>
        )}

        {/* BƯỚC 3: ĐẶT CỌC THÀNH CÔNG */}
        {step === 3 && (
          <div className="text-center py-6">
            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl font-bold">
              ✓
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">Đặt cọc thành công!</h3>
            <p className="text-slate-600 text-sm mb-6">
              Cảm ơn <b>{fullName}</b>. Mã đơn cọc <b>#{createdOrderCode}</b> đã được lưu thành công. Nhân viên showroom sẽ gọi điện xác nhận trong 15 phút.
            </p>
            <button
              onClick={onClose}
              className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-slate-800"
            >
              Đóng cửa sổ
            </button>
          </div>
        )}

      </div>
    </div>
  );
}