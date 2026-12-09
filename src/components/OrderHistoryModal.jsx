import React, { useState } from 'react';
import { showToast } from '../utils/toast';
import ConfirmModal from './ConfirmModal';
import { getAuthHeaders, apiUrl } from '../utils/authFetch';

// 🌟 1. BẢNG ÁNH XẠ TRẠNG THÁI TIẾNG VIỆT & MÀU SẮC
const STATUS_MAP = {
  pending: { label: 'Chờ duyệt', colorClass: 'bg-amber-100 text-amber-800 border-amber-200' },
  confirmed: { label: 'Đã xác nhận', colorClass: 'bg-blue-100 text-blue-800 border-blue-200' },
  deposited: { label: 'Đã đặt cọc', colorClass: 'bg-emerald-100 text-emerald-800 border-emerald-200 font-bold' },
  shipping: { label: 'Đang giao hàng', colorClass: 'bg-purple-100 text-purple-800 border-purple-200' },
  completed: { label: 'Hoàn thành', colorClass: 'bg-green-100 text-green-800 border-green-200' },
  cancelled: { label: 'Đã hủy', colorClass: 'bg-rose-100 text-rose-800 border-rose-200' },
};

export default function OrderHistoryModal({ isOpen, onClose, orders, onRefreshOrders, setOrders }) {
  const [cancelTargetOrder, setCancelTargetOrder] = useState(null);

  if (!isOpen) return null;

  const isTargetDeposit = cancelTargetOrder?.order_type?.toUpperCase() === 'DEPOSIT';
  const confirmTitle = isTargetDeposit ? "Xác nhận hủy đặt cọc" : "Xác nhận hủy đơn hàng";
  const confirmMessage = isTargetDeposit ? "Bạn có muốn hủy đặt cọc không?" : "Bạn có muốn hủy đơn này không?";
  const confirmBtnText = isTargetDeposit ? "Hủy đặt cọc" : "Hủy đơn";

  // 🔴 HÀM HỦY VÀ XÓA ĐƠN HÀNG VĨNH VIỄN KHỎI DATABASE
  const handleCancelOrder = async () => {
    if (!cancelTargetOrder) return;
    const orderId = cancelTargetOrder.order_id || cancelTargetOrder.id;
    setCancelTargetOrder(null);

    try {
      const res = await fetch(apiUrl(`/api/orders/${orderId}`), {
        method: 'DELETE',
        headers: getAuthHeaders()
      });

      const data = await res.json();

      if (data.success) {
        if (setOrders) {
          setOrders((prev) => prev.filter((item) => (item.order_id || item.id) !== orderId));
        }
        showToast(isTargetDeposit ? "Đã hủy đặt cọc thành công!" : "Đã hủy đơn hàng thành công!", "success");

        if (onRefreshOrders) {
          onRefreshOrders();
        }
      } else {
        showToast("Không thể xóa đơn: " + (data.message || data.error), "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Lỗi kết nối máy chủ khi hủy đơn!", "error");
    }
  };

  // Hàm định dạng tiền tệ Việt Nam
  const formatCurrency = (val) => {
    if (!val && val !== 0) return '0 đ';
    const num = typeof val === 'number' ? val : parseInt(String(val).replace(/[^\d]/g, ''), 10) || 0;
    return `${num.toLocaleString('vi-VN')} đ`;
  };


  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl relative max-h-[85vh] flex flex-col">

        {/* Header Modal */}
        <div className="flex justify-between items-center pb-4 border-b">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            📦 Lịch Sử Đặt Hàng & Đặt Cọc
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 font-bold text-xl">
            ✕
          </button>
        </div>

        {/* Danh sách đơn hàng */}
        <div className="overflow-y-auto flex-1 py-4 space-y-4">
          {!orders || orders.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <p className="text-4xl mb-2">📋</p>
              <p>Bạn chưa có đơn hàng hoặc đơn đặt cọc nào.</p>
            </div>
          ) : (
            orders.map((order) => {
              const currentOrderId = order.order_id || order.id;

              // 🌟 Tìm đoạn render trong orders.map((order) => { ... })
              const isDeposit = order.order_type?.toUpperCase() === 'DEPOSIT';

              // Ép logic: Nếu là Đặt cọc -> Lấy deposit_amount (Nếu DB bị lỗi/null thì mặc định 5.000.000 đ)
              const displayPrice = isDeposit
                ? (Number(order.deposit_amount) > 0 && Number(order.deposit_amount) <= 50000000
                  ? Number(order.deposit_amount)
                  : 5000000)
                : (Number(order.total_amount) || 0);

              // 🌟 CHUYỂN ĐỔI TRẠNG THÁI SANG TIẾNG VIỆT
              const statusKey = (order.status || '').toLowerCase();
              const statusInfo = STATUS_MAP[statusKey] || {
                label: order.status || 'Chờ xử lý',
                colorClass: 'bg-slate-100 text-slate-700 border-slate-200'
              };

              return (
                <div
                  key={currentOrderId}
                  className="border border-slate-200 rounded-xl p-4 bg-slate-50 hover:bg-slate-100/80 transition"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <span className="font-mono font-bold text-slate-900 text-base">
                        #{order.order_code || order.order_id || order.id}
                      </span>
                      <span className="ml-3 text-xs bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full font-semibold">
                        {isDeposit ? 'Đặt cọc xe' : 'Mua phụ tùng'}
                      </span>
                    </div>

                    {/* BADGE TIẾNG VIỆT */}
                    <span className={`text-xs px-3 py-1 rounded-full font-bold border ${statusInfo.colorClass}`}>
                      {statusInfo.label}
                    </span>
                  </div>

                  {/* Chi tiết xe/hàng */}
                  <div className="text-sm text-slate-600 space-y-1.5 mb-3 bg-white p-3 rounded-lg border border-slate-100">
                    {order.items && order.items.length > 0 ? (
                      order.items.map((item, idx) => {
                        const itemName = item.product_name_snapshot || item.product_name || item.name || item.productName || 'Phụ tùng / Sản phẩm';
                        return (
                          <div key={idx} className="font-medium text-slate-800 flex justify-between items-center">
                            <span>• {itemName}</span>
                            <span className="text-xs text-slate-500 font-semibold">x{item.quantity || 1}</span>
                          </div>
                        );
                      })
                    ) : (
                      <p className="font-medium text-slate-800">
                        • {order.product_name_snapshot || order.product_name || order.productName || order.name || 'Sản phẩm / Phụ tùng xe'}
                      </p>
                    )}

                    {order.showroom_name && (
                      <p className="text-xs text-slate-500 pt-1 border-t mt-1">📍 Showroom nhận: {order.showroom_name}</p>
                    )}
                  </div>

                  {/* Số tiền & Nút Hủy đơn (Chỉ cho hủy khi ở trạng thái Chờ duyệt / Đặt cọc) */}
                  <div className="flex justify-between items-center border-t border-slate-200 pt-3 mt-2">
                    <div>
                      <p className="text-xs text-slate-500">
                        {isDeposit ? 'Số tiền cọc:' : 'Tổng thanh toán:'}
                      </p>
                      <p className="font-bold text-red-600 text-base">
                        {formatCurrency(displayPrice)}
                      </p>
                    </div>

                    {/* RÀNG BUỘC NGHIỆP VỤ: CHỈ CHO HỦY KHI ĐƠN Ở TRẠNG THÁI CHỜ DUYỆT (PENDING / DEPOSITED) */}
                    {(statusKey === 'pending' || statusKey === 'deposited') ? (
                      <button
                        onClick={() => setCancelTargetOrder(order)}
                        className="bg-red-50 hover:bg-red-600 hover:text-white text-red-600 border border-red-200 font-bold text-xs px-4 py-2 rounded-lg transition shadow-sm active:scale-95"
                      >
                        🚫 {isDeposit ? 'Hủy đặt cọc này' : 'Hủy đơn hàng này'}
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400 font-semibold bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                        🔒 Đơn đang giao / Không thể hủy
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Modal */}
        <div className="pt-3 border-t text-right">
          <button
            onClick={onClose}
            className="bg-slate-200 hover:bg-slate-300 font-bold px-5 py-2 rounded-xl text-sm"
          >
            Đóng
          </button>
        </div>

      </div>

      {/* MODAL XÁC NHẬN HỦY ĐƠN / ĐẶT CỌC */}
      <ConfirmModal 
        isOpen={!!cancelTargetOrder}
        title={confirmTitle}
        message={confirmMessage}
        confirmText={confirmBtnText}
        cancelText="Quay lại"
        confirmColor="red"
        onConfirm={handleCancelOrder}
        onCancel={() => setCancelTargetOrder(null)}
      />
    </div>
  );
}