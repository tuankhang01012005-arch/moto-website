import React, { useState, useEffect } from 'react';
import { showToast } from '../utils/toast';
import { getAuthHeaders, apiUrl } from '../utils/authFetch';

export default function CheckoutModal({ 
  isOpen, 
  onClose, 
  cartItems, 
  cart, 
  totalPrice, 
  clearCart, 
  currentUser,
  onRefreshOrders 
}) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    note: ''
  });

  const [loading, setLoading] = useState(false);

  // 🔥 TỰ ĐỘNG ĐIỀN THÔNG TIN NGƯỜI DÙNG ĐÃ ĐĂNG NHẬP
  useEffect(() => {
    if (isOpen && currentUser) {
      setFormData(prev => ({
        ...prev,
        name: currentUser.full_name || currentUser.fullName || prev.name,
        phone: currentUser.phone || prev.phone
      }));
    }
  }, [isOpen, currentUser]);

  if (!isOpen) return null;

  // 🌟 1. LẤY DANH SÁCH SẢN PHẨM (Đã khai báo itemsList an toàn ở đây)
  const itemsList = cartItems || cart || [];

  // 🌟 2. TÍNH TỔNG TIỀN TỰ ĐỘNG
  const computedTotal = (totalPrice && totalPrice > 0)
    ? totalPrice
    : itemsList.reduce((sum, item) => {
        const rawPrice = item.price || item.unit_price || item.total_price || item.totalPrice || item.deposit_amount || 0;
        const numPrice = typeof rawPrice === 'number' ? rawPrice : parseInt(String(rawPrice).replace(/[^\d]/g, ''), 10) || 0;
        const qty = item.quantity || item.qty || 1;
        return sum + (numPrice * qty);
      }, 0);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Tự động lấy Email khách hàng an toàn
    let storedEmail = '';
    try {
      const rawUser = localStorage.getItem('user');
      if (rawUser && rawUser !== 'undefined' && rawUser !== 'null') {
        storedEmail = JSON.parse(rawUser)?.email || '';
      }
    } catch (_) {}

    const userEmail = 
      currentUser?.email || 
      storedEmail || 
      'khachhang@gmail.com';

    const orderData = {
      email: userEmail,
      customer_name: formData.name,
      phone: formData.phone,
      address: formData.address,
      note: formData.note,
      items: itemsList,
      total_amount: computedTotal
    };

    try {
      const res = await fetch(apiUrl('/api/orders'), {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(orderData)
      });

      const data = await res.json();
      if (data.success) {
        showToast('Đặt hàng thành công!', 'success');
        if (clearCart) clearCart();
        const newOrderObj = {
          order_code: data.order_code || ('HD' + Math.floor(100000 + Math.random() * 900000)),
          customer_name: formData.name,
          customer_phone: formData.phone,
          customer_email: userEmail,
          total_amount: computedTotal,
          order_type: 'COD',
          status: 'pending',
          created_at: new Date().toISOString(),
          items: itemsList
        };
        if (onRefreshOrders) onRefreshOrders(newOrderObj);
        onClose();
      } else {
        showToast('Đặt hàng thất bại: ' + data.message, 'error');
      }
    } catch (err) {
      showToast('Lỗi kết nối Server: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden relative">
        <div className="flex justify-between items-center p-5 border-b">
          <h3 className="text-xl font-bold text-gray-800">🚚 Thông Tin Giao Hàng COD</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl font-bold">&times;</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Họ và tên người nhận *</label>
            <input 
              type="text" 
              name="name" 
              required 
              value={formData.name} 
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
              placeholder="Nhập họ tên"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại *</label>
            <input 
              type="tel" 
              name="phone" 
              required 
              value={formData.phone} 
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
              placeholder="Nhập số điện thoại"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Địa chỉ nhận hàng *</label>
            <textarea 
              name="address" 
              required 
              rows="2"
              value={formData.address} 
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
              placeholder="Nhập địa chỉ giao hàng"
            ></textarea>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ghi chú (Không bắt buộc)</label>
            <input 
              type="text" 
              name="note" 
              value={formData.note} 
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
              placeholder="Ghi chú thêm cho shipper"
            />
          </div>

          <div className="pt-4 border-t flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">Tổng thanh toán COD</p>
              <p className="text-2xl font-bold text-red-600">
                {computedTotal.toLocaleString('vi-VN')} đ
              </p>
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition shadow-lg disabled:opacity-50"
            >
              {loading ? 'ĐANG XỬ LÝ...' : 'XÁC NHẬN ĐẶT HÀNG'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}