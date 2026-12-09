import React, { useState } from 'react';
import ProductFormModal from '../components/ProductFormModal';
import ConfirmModal from '../components/ConfirmModal';
import RevenueStatsTab from '../components/RevenueStatsTab';
import AppointmentsAdminTab from '../components/AppointmentsAdminTab';
import { showToast } from '../utils/toast';

export default function AdminDashboardPage({
  orders = [],
  bikeProducts = [],
  handleNavClick,
  currentUser,
  onAddProduct,
  onEditProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onRefreshOrders,
  onDeleteOrder,
  onClearCancelledOrders,
  usersList = [],
  onFetchUsers,
  onCreateUser,
  onToggleUserStatus,
  onDeleteUserAccount,
  appointments = [],
  onRefreshAppointments,
  onUpdateAppointmentStatus,
  onDeleteAppointment
}) {
  const [activeAdminTab, setActiveAdminTab] = useState('PRODUCTS_MGR');
  const isCurrentAdmin = (currentUser?.role || '').toUpperCase() === 'ADMIN';
  const pendingAppointmentsCount = appointments.filter((a) => (a.status || 'pending').toLowerCase() === 'pending').length;

  // State xác nhận bằng Modal UI
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmColor: 'red',
    onConfirm: null
  });

  const askConfirm = (title, message, onConfirm, confirmColor = 'red') => {
    setConfirmState({
      isOpen: true,
      title,
      message,
      confirmColor,
      onConfirm: () => {
        if (onConfirm) onConfirm();
        setConfirmState((prev) => ({ ...prev, isOpen: false }));
      }
    });
  };

  // State quản lý Modal Thêm / Sửa Sản phẩm
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // State Lọc & Tìm kiếm trong Bảng Sản phẩm Admin
  const [adminSearch, setAdminSearch] = useState('');
  const [adminCategoryFilter, setAdminCategoryFilter] = useState('ALL');

  // State Lọc & Tìm kiếm trong Bảng Đơn hàng Admin
  const [orderSearchQuery, setOrderSearchQuery] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('ALL');

  //  STATE & LOGIC : QUẢN LÝ TÀI KHOẢN NGƯỜI DÙNG
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('ALL');
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [newUserForm, setNewUserForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    role: 'CUSTOMER'
  });

  const filteredUsers = usersList.filter((u) => {
    const roleMatch = userRoleFilter === 'ALL' || (u.role || 'CUSTOMER').toUpperCase() === userRoleFilter;
    const searchMatch = !userSearchQuery ||
      (u.full_name && u.full_name.toLowerCase().includes(userSearchQuery.toLowerCase())) ||
      (u.email && u.email.toLowerCase().includes(userSearchQuery.toLowerCase())) ||
      (u.phone && u.phone.includes(userSearchQuery));
    return roleMatch && searchMatch;
  });

  // Lọc Đơn Hàng Admin
  const filteredAdminOrders = orders.filter((o) => {
    const statusMatch = orderStatusFilter === 'ALL' || (o.status || 'pending').toLowerCase() === orderStatusFilter.toLowerCase();
    const searchMatch = !orderSearchQuery ||
      (o.order_code && o.order_code.toLowerCase().includes(orderSearchQuery.toLowerCase())) ||
      (o.customer_name && o.customer_name.toLowerCase().includes(orderSearchQuery.toLowerCase())) ||
      (o.customer_phone && o.customer_phone.includes(orderSearchQuery)) ||
      (o.full_name && o.full_name.toLowerCase().includes(orderSearchQuery.toLowerCase()));

    return statusMatch && searchMatch;
  });

  const handleUpdateStatusClick = (order, newStatus) => {
    const orderId = order.order_id || order.id;
    const isDeposit = order.order_type?.toUpperCase() === 'DEPOSIT';

    let title = 'Xác nhận chuyển trạng thái';
    let confirmMsg = '';

    if (newStatus === 'cancelled') {
      title = isDeposit ? 'Xác nhận hủy đặt cọc' : 'Xác nhận hủy đơn hàng';
      confirmMsg = isDeposit ? 'Bạn có muốn hủy đặt cọc không?' : 'Bạn có muốn hủy đơn này không?';
    } else {
      const STATUS_TEXT_MAP = {
        pending: 'Chờ duyệt',
        confirmed: isDeposit ? 'Đã xác nhận cọc' : 'Đã xác nhận',
        deposited: 'Đã đặt cọc',
        shipping: 'Đang giao hàng',
        completed: isDeposit ? 'Đã bàn giao xe' : 'Hoàn thành',
        cancelled: isDeposit ? 'Đã hủy cọc' : 'Đã hủy'
      };
      const statusLabel = STATUS_TEXT_MAP[newStatus] || newStatus;
      confirmMsg = `Bạn có chắc chắn muốn chuyển đơn #${order.order_code || orderId} sang trạng thái "${statusLabel}"?`;
    }

    askConfirm(
      title,
      confirmMsg,
      () => {
        if (onUpdateOrderStatus) {
          onUpdateOrderStatus(orderId, newStatus);
        }
      },
      newStatus === 'cancelled' ? 'red' : 'blue'
    );
  };

  const formatCurrency = (val) => `${Number(val || 0).toLocaleString('vi-VN')} đ`;

  // Lọc sản phẩm trong Quản lý kho Admin
  const filteredAdminProducts = bikeProducts.filter((p) => {
    const matchesSearch = !adminSearch ||
      p.name.toLowerCase().includes(adminSearch.toLowerCase()) ||
      p.sku?.toLowerCase().includes(adminSearch.toLowerCase()) ||
      p.brand?.toLowerCase().includes(adminSearch.toLowerCase());

    const matchesCat = adminCategoryFilter === 'ALL' || p.category === adminCategoryFilter;
    return matchesSearch && matchesCat;
  });

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (product) => {
    setEditingProduct(product);
    setIsFormModalOpen(true);
  };

  const handleFormSubmit = (productData) => {
    if (editingProduct) {
      if (onEditProduct) onEditProduct(productData);
      showToast('✅ Đã cập nhật thông tin sản phẩm thành công!', 'success');
    } else {
      if (onAddProduct) onAddProduct(productData);
      showToast('🎉 Đã thêm sản phẩm mới vào kho thành công!', 'success');
    }
  };

  const handleDelete = (product) => {
    askConfirm(
      'Xác nhận xóa sản phẩm',
      `Bạn có chắc chắn muốn xóa sản phẩm "${product.name}" khỏi hệ thống không?`,
      () => {
        if (onDeleteProduct) onDeleteProduct(product.id || product.sku || product.name);
        showToast('Đã xóa sản phẩm thành công!', 'success');
      },
      'red'
    );
  };

  if (!isCurrentAdmin) {
    return null;
  }

  return (
    <div className="bg-slate-900 text-slate-100 min-h-screen pb-16">

      {/* BAR TIÊU ĐỀ ADMIN BANNER */}
      <div className="bg-slate-800 border-b border-slate-700 py-4 px-6 md:px-12 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="bg-red-600 text-white p-2 rounded-xl text-xl font-bold">⚙️</span>
          <div>
            <h1 className="text-xl font-black text-white tracking-wide uppercase">
              HỆ THỐNG QUẢN TRỊ ADMIN (MÔTÔ & PHỤ TÙNG)
            </h1>
            <p className="text-xs text-slate-400">
              Xin chào, <strong className="text-amber-400">{currentUser?.full_name || currentUser?.email || 'Quản trị viên'}</strong> (Role: ADMIN)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onRefreshOrders && (
            <button
              onClick={onRefreshOrders}
              className="bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-bold px-3.5 py-2 rounded-xl transition border border-amber-500/30 flex items-center gap-1.5 shadow"
              title="Tải lại toàn bộ đơn hàng mới nhất từ PostgreSQL CSDL"
            >
              <span>🔄</span> Tải Lại Đơn Hàng CSDL
            </button>
          )}
          <button
            onClick={() => handleNavClick('HOME')}
            className="bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-bold px-4 py-2 rounded-xl transition border border-slate-600 flex items-center gap-1.5"
          >
            <span>🏠</span> Trở về Trang Khách Hàng
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pt-6 space-y-6">

        {/* TABS CHUYỂN ĐỔI CHỨC NĂNG ADMIN (5 MỤC QUẢN LÝ CHÍNH) */}
        <div className="flex border-b border-slate-700 bg-slate-800/80 rounded-2xl p-1.5 overflow-x-auto gap-2">
          {[
            { id: 'PRODUCTS_MGR', label: '📦 QUẢN LÝ SẢN PHẨM' },
            { id: 'USERS_MGR', label: '👤 QUẢN LÝ KHÁCH HÀNG' },
            { id: 'ORDERS_MGR', label: '🚚 QUẢN LÝ ĐƠN HÀNG' },
            {
              id: 'APPOINTMENTS_MGR',
              label: pendingAppointmentsCount > 0
                ? `📅 DUYỆT LỊCH HẸN (${pendingAppointmentsCount})`
                : '📅 DUYỆT LỊCH HẸN'
            },
            { id: 'REVENUE_MGR', label: '📊 THỐNG KÊ DOANH THU' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveAdminTab(tab.id)}
              className={`py-2.5 px-6 font-bold text-xs rounded-xl transition shrink-0 uppercase tracking-wider ${activeAdminTab === tab.id
                ? 'bg-red-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ================= TAB 4: DUYỆT LỊCH HẸN BẢO DƯỠNG & LÁI THỬ ================= */}
        {activeAdminTab === 'APPOINTMENTS_MGR' && (
          <AppointmentsAdminTab
            appointments={appointments}
            onRefreshAppointments={onRefreshAppointments}
            onUpdateAppointmentStatus={onUpdateAppointmentStatus}
            onDeleteAppointment={onDeleteAppointment}
          />
        )}

        {/* ================= TAB 5: THỐNG KÊ DOANH THU ================= */}
        {activeAdminTab === 'REVENUE_MGR' && (
          <RevenueStatsTab
            orders={orders}
            onRefreshOrders={onRefreshOrders}
          />
        )}



        {/* ================= TAB 2: QUẢN LÝ SẢN PHẨM & KHO (CRUD B2) ================= */}
        {activeAdminTab === 'PRODUCTS_MGR' && (
          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 space-y-5">

            {/* THANH TÁC VỤ: TIÊU ĐỀ + NÚT THÊM MỚI + Ô TÌM KIẾM */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-700 pb-4">
              <div>
                <h3 className="font-black text-white text-base uppercase tracking-wide flex items-center gap-2">
                  <span>📦</span> QUẢN LÝ DANH MỤC SẢN PHẨM & TỒN KHO
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Tổng số sản phẩm trong kho: <strong className="text-amber-400 font-bold">{bikeProducts.length}</strong>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Lọc danh mục */}
                <select
                  value={adminCategoryFilter}
                  onChange={(e) => setAdminCategoryFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-xl text-xs px-3 py-2 text-slate-300 font-semibold focus:outline-none"
                >
                  <option value="ALL">-- Tất cả danh mục --</option>
                  <option value="XE MÁY">XE MÁY & MÔTÔ</option>
                  <option value="PHỤ TÙNG">PHỤ TÙNG XE</option>
                  <option value="PHỤ KIỆN">PHỤ KIỆN BẢO HỘ</option>
                </select>

                {/* Tìm kiếm */}
                <input
                  type="text"
                  placeholder="Tìm tên, mã SKU, hãng..."
                  value={adminSearch}
                  onChange={(e) => setAdminSearch(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-xl text-xs px-3 py-2 text-white focus:outline-none focus:border-red-500 w-48"
                />

                {/* Nút Thêm Mới */}
                <button
                  onClick={handleOpenAddModal}
                  className="bg-red-600 hover:bg-red-700 text-white text-xs font-black px-4 py-2 rounded-xl transition shadow-lg shadow-red-600/30 uppercase tracking-wider flex items-center gap-1.5"
                >
                  <span>➕</span> Thêm Sản Phẩm Mới
                </button>
              </div>
            </div>

            {/* BẢNG QUẢN LÝ KHO SẢN PHẨM */}
            <div className="overflow-x-auto rounded-xl border border-slate-700">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900 text-slate-400 uppercase font-black tracking-wider text-[11px] border-b border-slate-700">
                  <tr>
                    <th className="py-3 px-4">Ảnh</th>
                    <th className="py-3 px-4">Tên sản phẩm / SKU</th>
                    <th className="py-3 px-4">Danh mục & Hãng</th>
                    <th className="py-3 px-4">Giá bán</th>
                    <th className="py-3 px-4">Tồn kho (Stock)</th>
                    <th className="py-3 px-4 text-center">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/60 font-medium">
                  {filteredAdminProducts.length > 0 ? (
                    filteredAdminProducts.map((p, idx) => {
                      const stockNum = p.stock !== undefined ? p.stock : 10;
                      const isLowStock = stockNum <= 5;
                      return (
                        <tr key={idx} className="hover:bg-slate-700/40 transition">

                          {/* Ảnh */}
                          <td className="py-3 px-4">
                            <img src={p.img} alt="" className="w-12 h-12 object-contain bg-slate-900 rounded-lg p-1 border border-slate-700" />
                          </td>

                          {/* Tên & SKU */}
                          <td className="py-3 px-4">
                            <p className="font-bold text-white text-xs">{p.name}</p>
                            <p className="text-[10px] text-slate-400 font-mono mt-0.5">SKU: <strong className="text-slate-300">{p.sku || 'N/A'}</strong></p>
                          </td>

                          {/* Danh mục & Hãng */}
                          <td className="py-3 px-4">
                            <span className="inline-block bg-slate-700 text-slate-300 px-2 py-0.5 rounded text-[10px] font-bold mr-1">
                              {p.category || 'MÔTÔ'}
                            </span>
                            {p.brand && <span className="text-[11px] text-amber-400 font-bold">{p.brand}</span>}
                          </td>

                          {/* Giá bán */}
                          <td className="py-3 px-4 font-black text-red-400 text-xs">
                            {p.price}
                          </td>

                          {/* Tồn kho & Badge Cảnh báo */}
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <span className="font-black text-white text-sm">{stockNum}</span>
                              {isLowStock ? (
                                <span className="inline-flex items-center gap-1 whitespace-nowrap bg-red-500/20 text-red-400 border border-red-500/30 text-[10px] font-extrabold px-2 py-0.5 rounded-full animate-pulse">
                                  ⚠️ Sắp hết hàng
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 whitespace-nowrap bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                  🟢 Còn hàng
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Thao tác Sửa / Xóa */}
                          <td className="py-3 px-4 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => handleOpenEditModal(p)}
                                className="bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white border border-blue-500/30 px-3 py-1.5 rounded-lg transition text-xs font-bold flex items-center gap-1"
                                title="Chỉnh sửa sản phẩm"
                              >
                                ✏️ Sửa
                              </button>
                              <button
                                onClick={() => handleDelete(p)}
                                className="bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/30 px-3 py-1.5 rounded-lg transition text-xs font-bold flex items-center gap-1"
                                title="Xóa sản phẩm"
                              >
                                🗑️ Xóa
                              </button>
                            </div>
                          </td>

                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="6" className="text-center py-12 text-slate-400 italic">
                        Không tìm thấy sản phẩm nào khớp với từ khóa tìm kiếm!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

          </div>
        )}

        {/* ================= TAB 3: QUẢN LÝ & DUYỆT ĐƠN HÀNG (CRUD B3) ================= */}
        {activeAdminTab === 'ORDERS_MGR' && (
          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 space-y-5">

            {/* THANH TÁC VỤ: TIÊU ĐỀ + BỘ LỌC TRẠNG THÁI + Ô TÌM KIẾM */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-700 pb-4">
              <div>
                <h3 className="font-black text-white text-base uppercase tracking-wide flex items-center gap-2">
                  <span>🚚</span> QUẢN LÝ & DUYỆT ĐƠN HÀNG KHÁCH HÀNG
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Tổng đơn hàng trong CSDL: <strong className="text-amber-400 font-bold">{orders.length}</strong> đơn
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {onClearCancelledOrders && (
                  <button
                    onClick={onClearCancelledOrders}
                    className="bg-red-900/40 hover:bg-red-800 text-red-300 border border-red-500/40 text-xs font-bold px-3 py-2 rounded-xl transition flex items-center gap-1 shadow"
                    title="Xóa tất cả các đơn hàng đã hủy"
                  >
                    <span>🗑️</span> Xóa Tất Cả Đơn Đã Hủy
                  </button>
                )}

                {/* Lọc Trạng Thái */}
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-xl text-xs px-3 py-2 text-slate-300 font-semibold focus:outline-none"
                >
                  <option value="ALL">-- Tất cả trạng thái --</option>
                  <option value="pending">⏳ Chờ duyệt (pending)</option>
                  <option value="confirmed">✅ Đã xác nhận (confirmed)</option>
                  <option value="deposited">💳 Đã đặt cọc (deposited)</option>
                  <option value="shipping">🚚 Đang giao hàng (shipping)</option>
                  <option value="completed">🎉 Hoàn thành (completed)</option>
                  <option value="cancelled">❌ Đã hủy (cancelled)</option>
                </select>

                {/* Ô tìm kiếm đơn */}
                <input
                  type="text"
                  placeholder="Tìm mã đơn, tên khách, SĐT..."
                  value={orderSearchQuery}
                  onChange={(e) => setOrderSearchQuery(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-xl text-xs px-3 py-2 text-white focus:outline-none focus:border-red-500 w-52"
                />
              </div>
            </div>

            {/* BẢNG DANH SÁCH ĐƠN HÀNG */}
            <div className="overflow-x-auto rounded-xl border border-slate-700">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900 text-slate-400 uppercase font-black tracking-wider text-[11px] border-b border-slate-700">
                  <tr>
                    <th className="py-3 px-4">Mã đơn & Ngày đặt</th>
                    <th className="py-3 px-4">Khách hàng & SĐT</th>
                    <th className="py-3 px-4">Chi tiết món hàng</th>
                    <th className="py-3 px-4">Thành tiền</th>
                    <th className="py-3 px-4">Trạng thái hiện tại</th>
                    <th className="py-3 px-4 text-center">Thao tác duyệt đơn</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/60 font-medium">
                  {filteredAdminOrders.length > 0 ? (
                    filteredAdminOrders.map((ord, idx) => {
                      const isDeposit = ord.order_type?.toUpperCase() === 'DEPOSIT';
                      const currentStatus = (ord.status || 'pending').toLowerCase();

                      // Render nhãn trạng thái Tiếng Việt (Phân biệt Đặt cọc xe và Đặt hàng phụ tùng)
                      let statusBadge;
                      if (isDeposit) {
                        if (currentStatus === 'confirmed') {
                          statusBadge = (
                            <span className="inline-flex items-center gap-1 whitespace-nowrap bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 px-2.5 py-1 rounded-full text-[10px] font-black">
                              ✅ Đã xác nhận đặt cọc
                            </span>
                          );
                        } else if (currentStatus === 'completed') {
                          statusBadge = (
                            <span className="inline-flex items-center gap-1 whitespace-nowrap bg-green-500/20 text-green-400 border border-green-500/30 px-2.5 py-1 rounded-full text-[10px] font-bold">
                              🎉 Đã bàn giao xe
                            </span>
                          );
                        } else if (currentStatus === 'cancelled') {
                          statusBadge = (
                            <span className="inline-flex items-center gap-1 whitespace-nowrap bg-red-500/20 text-red-400 border border-red-500/30 px-2.5 py-1 rounded-full text-[10px] font-bold line-through">
                              ❌ Đã hủy cọc
                            </span>
                          );
                        } else {
                          statusBadge = (
                            <span className="inline-flex items-center gap-1 whitespace-nowrap bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2.5 py-1 rounded-full text-[10px] font-bold">
                              💳 Đặt cọc xe
                            </span>
                          );
                        }
                      } else {
                        if (currentStatus === 'confirmed') {
                          statusBadge = (
                            <span className="inline-flex items-center gap-1 whitespace-nowrap bg-blue-500/20 text-blue-400 border border-blue-500/30 px-2.5 py-1 rounded-full text-[10px] font-bold">
                              ✅ Đã duyệt đơn
                            </span>
                          );
                        } else if (currentStatus === 'shipping') {
                          statusBadge = (
                            <span className="inline-flex items-center gap-1 whitespace-nowrap bg-purple-500/20 text-purple-400 border border-purple-500/30 px-2.5 py-1 rounded-full text-[10px] font-bold animate-pulse">
                              🚚 Đang giao hàng
                            </span>
                          );
                        } else if (currentStatus === 'completed') {
                          statusBadge = (
                            <span className="inline-flex items-center gap-1 whitespace-nowrap bg-green-500/20 text-green-400 border border-green-500/30 px-2.5 py-1 rounded-full text-[10px] font-bold">
                              🎉 Hoàn thành
                            </span>
                          );
                        } else if (currentStatus === 'cancelled') {
                          statusBadge = (
                            <span className="inline-flex items-center gap-1 whitespace-nowrap bg-red-500/20 text-red-400 border border-red-500/30 px-2.5 py-1 rounded-full text-[10px] font-bold line-through">
                              ❌ Đã hủy đơn
                            </span>
                          );
                        } else {
                          statusBadge = (
                            <span className="inline-flex items-center gap-1 whitespace-nowrap bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2.5 py-1 rounded-full text-[10px] font-bold">
                              ⏳ Chờ duyệt
                            </span>
                          );
                        }
                      }

                      return (
                        <tr key={idx} className="hover:bg-slate-700/40 transition">

                          {/* Mã đơn & Ngày */}
                          <td className="py-3 px-4">
                            <p className="font-mono font-black text-amber-400 text-sm">
                              #{ord.order_code || ord.order_id || ord.id}
                            </p>
                            <p className="text-[10px] text-slate-400 mt-0.5">
                              {ord.created_at ? new Date(ord.created_at).toLocaleString('vi-VN') : 'Mới đặt'}
                            </p>
                          </td>

                          {/* Thông tin Khách hàng */}
                          <td className="py-3 px-4">
                            <p className="font-bold text-white text-xs">
                              {ord.customer_name || ord.full_name || 'Khách vãng lai'}
                            </p>
                            <p className="text-[11px] text-sky-400 font-mono mt-0.5">
                              📞 {ord.customer_phone || ord.phone || 'N/A'}
                            </p>
                            {ord.customer_email && (
                              <p className="text-[10px] text-slate-400">{ord.customer_email}</p>
                            )}
                          </td>

                          {/* Chi tiết món hàng */}
                          <td className="py-3 px-4">
                            {ord.items && Array.isArray(ord.items) && ord.items.length > 0 ? (
                              <div className="space-y-1 max-w-xs">
                                {ord.items.map((it, i) => (
                                  <div key={i} className="text-[11px] text-slate-200 font-medium">
                                    • {it.product_name || it.name} <strong className="text-amber-400 font-bold">x{it.quantity || 1}</strong>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs text-slate-300 italic">{isDeposit ? 'Đặt cọc xe máy' : 'Phụ tùng môtô'}</p>
                            )}
                          </td>

                          {/* Thành tiền */}
                          <td className="py-3 px-4 font-black text-red-400 text-xs">
                            {formatCurrency(isDeposit ? ord.deposit_amount : ord.total_amount)}
                            <p className="text-[10px] text-slate-400 font-normal">
                              {isDeposit ? 'Tiền cọc giữ xe' : 'Thanh toán COD'}
                            </p>
                          </td>

                          {/* Trạng thái */}
                          <td className="py-3 px-4">
                            {statusBadge}
                          </td>

                          {/* Thao tác Duyệt đơn */}
                          <td className="py-3 px-4 text-center">
                            {isDeposit ? (
                              /* 🌟 THAO TÁC RIÊNG CHO ĐƠN ĐẶT CỌC XE MÁY */
                              <div className="flex flex-wrap items-center justify-center gap-1.5">
                                {(currentStatus === 'deposited' || currentStatus === 'pending') && (
                                  <button
                                    onClick={() => handleUpdateStatusClick(ord, 'confirmed')}
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded-lg text-[11px] font-bold transition shadow"
                                    title="Xác nhận đặt cọc xe cho khách"
                                  >
                                    ✅ Xác Nhận Đặt Cọc
                                  </button>
                                )}
                                {currentStatus === 'confirmed' && (
                                  <button
                                    onClick={() => handleUpdateStatusClick(ord, 'completed')}
                                    className="bg-green-600 hover:bg-green-700 text-white px-2.5 py-1 rounded-lg text-[11px] font-bold transition shadow"
                                    title="Xác nhận khách đã nhận bàn giao xe tại Showroom"
                                  >
                                    🎉 Đã Bàn Giao Xe
                                  </button>
                                )}
                                {currentStatus !== 'cancelled' && currentStatus !== 'completed' && (
                                  <button
                                    onClick={() => handleUpdateStatusClick(ord, 'cancelled')}
                                    className="bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/30 px-2 py-1 rounded-lg text-[11px] font-bold transition"
                                    title="Hủy đơn đặt cọc này"
                                  >
                                    ❌ Hủy Cọc
                                  </button>
                                )}
                                {(currentStatus === 'cancelled' || currentStatus === 'completed') && onDeleteOrder && (
                                  <button
                                    onClick={() => {
                                      const orderId = ord.order_id || ord.id || ord.order_code;
                                      askConfirm(
                                        'Xác nhận hủy đặt cọc',
                                        'Bạn có muốn hủy đặt cọc không?',
                                        () => onDeleteOrder(orderId),
                                        'red'
                                      );
                                    }}
                                    className="bg-red-600/30 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/40 px-2.5 py-1 rounded-lg text-[11px] font-bold transition shadow flex items-center gap-1"
                                    title="Xóa đơn hàng"
                                  >
                                    🗑️ Xóa Đơn
                                  </button>
                                )}
                              </div>
                            ) : (
                              /* 🌟 THAO TÁC CHO ĐƠN PHỤ TÙNG (GIAO HÀNG COD) */
                              currentStatus !== 'cancelled' && currentStatus !== 'completed' ? (
                                <div className="flex flex-wrap items-center justify-center gap-1.5">
                                  {currentStatus === 'pending' && (
                                    <button
                                      onClick={() => handleUpdateStatusClick(ord, 'confirmed')}
                                      className="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded-lg text-[11px] font-bold transition shadow"
                                      title="Duyệt đơn hàng này"
                                    >
                                      ✅ Duyệt Đơn
                                    </button>
                                  )}
                                  {currentStatus === 'confirmed' && (
                                    <button
                                      onClick={() => handleUpdateStatusClick(ord, 'shipping')}
                                      className="bg-purple-600 hover:bg-purple-700 text-white px-2.5 py-1 rounded-lg text-[11px] font-bold transition shadow"
                                      title="Chuyển sang trạng thái đang giao hàng"
                                    >
                                      🚚 Giao Hàng
                                    </button>
                                  )}
                                  {currentStatus === 'shipping' && (
                                    <button
                                      onClick={() => handleUpdateStatusClick(ord, 'completed')}
                                      className="bg-green-600 hover:bg-green-700 text-white px-2.5 py-1 rounded-lg text-[11px] font-bold transition shadow"
                                      title="Xác nhận đã giao hàng xong"
                                    >
                                      🎉 Hoàn Thành
                                    </button>
                                  )}
                                  <button
                                    onClick={() => handleUpdateStatusClick(ord, 'cancelled')}
                                    className="bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/30 px-2 py-1 rounded-lg text-[11px] font-bold transition"
                                    title="Hủy đơn hàng này"
                                  >
                                    ❌ Hủy
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center justify-center gap-1.5">
                                  {onDeleteOrder && (
                                    <button
                                      onClick={() => {
                                        const orderId = ord.order_id || ord.id || ord.order_code;
                                        askConfirm(
                                          'Xác nhận hủy đơn hàng',
                                          'Bạn có muốn hủy đơn này không?',
                                          () => onDeleteOrder(orderId),
                                          'red'
                                        );
                                      }}
                                      className="bg-red-600/30 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/40 px-2.5 py-1 rounded-lg text-[11px] font-bold transition shadow flex items-center gap-1"
                                      title="Xóa vĩnh viễn đơn hàng này khỏi CSDL PostgreSQL"
                                    >
                                      🗑️ Xóa Đơn
                                    </button>
                                  )}
                                </div>
                              )
                            )}
                          </td>

                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="6" className="text-center py-12 text-slate-400 italic">
                        Chưa có đơn hàng nào khớp với tìm kiếm!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

          </div>
        )}

        {/* ================= TAB 4: QUẢN LÝ TÀI KHOẢN NGƯỜI DÙNG (BƯỚC B5) ================= */}
        {activeAdminTab === 'USERS_MGR' && (
          <div className="space-y-6">

            {/* THỐNG KÊ TÀI KHOẢN THUỘC CSDL */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                <p className="text-[10px] font-bold text-slate-400 uppercase">TỔNG TÀI KHOẢN CSDL</p>
                <p className="text-xl font-black text-white mt-1">{usersList.length} <span className="text-xs font-normal text-slate-400">user</span></p>
              </div>

              <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                <p className="text-[10px] font-bold text-red-400 uppercase">⚙️ QUẢN TRỊ VIÊN (ADMIN)</p>
                <p className="text-xl font-black text-red-400 mt-1">
                  {usersList.filter((u) => (u.role || '').toUpperCase() === 'ADMIN').length} <span className="text-xs font-normal text-slate-400">admin</span>
                </p>
              </div>

              <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                <p className="text-[10px] font-bold text-sky-400 uppercase">👤 KHÁCH HÀNG (CUSTOMER)</p>
                <p className="text-xl font-black text-sky-400 mt-1">
                  {usersList.filter((u) => (u.role || '').toUpperCase() !== 'ADMIN').length} <span className="text-xs font-normal text-slate-400">khách</span>
                </p>
              </div>

              <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                <p className="text-[10px] font-bold text-amber-400 uppercase">🔒 TÀI KHOẢN ĐÃ KHÓA</p>
                <p className="text-xl font-black text-amber-400 mt-1">
                  {usersList.filter((u) => (u.status || '').toUpperCase() === 'LOCKED').length} <span className="text-xs font-normal text-slate-400">tài khoản</span>
                </p>
              </div>
            </div>

            {/* THANH THAO TÁC & TÌM KIẾM TÀI KHOẢN */}
            <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                {isCurrentAdmin && (
                  <>
                    <button
                      onClick={() => {
                        setNewUserForm({ email: '', fullName: '', phone: '', password: '', role: 'CUSTOMER' });
                        setIsAddUserModalOpen(true);
                      }}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition flex items-center gap-1.5 shadow"
                    >
                      <span>➕</span> Thêm Tài Khoản Mới
                    </button>

                    <button
                      onClick={() => {
                        setNewUserForm({ email: '', fullName: '', phone: '', password: '', role: 'ADMIN' });
                        setIsAddUserModalOpen(true);
                      }}
                      className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition flex items-center gap-1.5 shadow border border-red-400/30"
                      title="Chỉ tài khoản Admin mới có quyền tạo tài khoản Admin"
                    >
                      <span>⚙️</span> Tạo Tài Khoản Admin
                    </button>
                  </>
                )}

                {onFetchUsers && (
                  <button
                    onClick={onFetchUsers}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-2 rounded-xl transition flex items-center gap-1.5 shadow"
                    title="Tải lại toàn bộ tài khoản từ CSDL PostgreSQL"
                  >
                    <span>🔄</span> Tải Lại CSDL
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Lọc Phân Quyền */}
                <select
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-xl text-xs px-3 py-2 text-slate-300 font-semibold focus:outline-none"
                >
                  <option value="ALL">-- Tất cả vai trò --</option>
                  <option value="ADMIN">⚙️ Quản Trị Viên (ADMIN)</option>
                  <option value="CUSTOMER">👤 Khách Hàng (CUSTOMER)</option>
                </select>

                {/* Ô tìm kiếm người dùng */}
                <input
                  type="text"
                  placeholder="Tìm email, họ tên, SĐT..."
                  value={userSearchQuery}
                  onChange={(e) => setUserSearchQuery(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-xl text-xs px-3 py-2 text-white focus:outline-none focus:border-emerald-500 w-56"
                />
              </div>
            </div>

            {/* BẢNG DANH SÁCH TÀI KHOẢN NGƯỜI DÙNG */}
            <div className="overflow-x-auto rounded-xl border border-slate-700">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900 text-slate-400 uppercase font-black tracking-wider text-[11px] border-b border-slate-700">
                  <tr>
                    <th className="py-3 px-4">#ID & Vai Trò</th>
                    <th className="py-3 px-4">Họ & Tên Người Dùng</th>
                    <th className="py-3 px-4">Email Liên Hệ</th>
                    <th className="py-3 px-4">Số Điện Thoại</th>
                    <th className="py-3 px-4">Trạng Thái Khoản</th>
                    <th className="py-3 px-4 text-center">Thao Tác Quản Lý</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/60 font-medium">
                  {filteredUsers.length > 0 ? (
                    filteredUsers.map((user, idx) => {
                      const userRole = (user.role || 'CUSTOMER').toUpperCase();
                      const isUserAdmin = userRole === 'ADMIN';
                      const isLocked = (user.status || 'ACTIVE').toUpperCase() === 'LOCKED';

                      return (
                        <tr key={idx} className="hover:bg-slate-700/40 transition">

                          {/* ID & Badge Role */}
                          <td className="py-3 px-4">
                            <span className="font-mono font-bold text-slate-400 block text-xs">
                              #{user.user_id || user.id || (idx + 1)}
                            </span>
                            {isUserAdmin ? (
                              <span className="bg-red-500/20 text-red-400 border border-red-500/30 px-2 py-0.5 rounded text-[10px] font-black uppercase inline-block mt-0.5">
                                ⚙️ ADMIN
                              </span>
                            ) : (
                              <span className="bg-sky-500/20 text-sky-400 border border-sky-500/30 px-2 py-0.5 rounded text-[10px] font-bold uppercase inline-block mt-0.5">
                                👤 KHÁCH HÀNG
                              </span>
                            )}
                          </td>

                          {/* Họ & Tên */}
                          <td className="py-3 px-4 font-bold text-white text-xs">
                            {user.full_name || 'Chưa cập nhật tên'}
                          </td>

                          {/* Email */}
                          <td className="py-3 px-4 font-mono text-xs text-amber-300">
                            {user.email}
                          </td>

                          {/* SĐT */}
                          <td className="py-3 px-4 font-mono text-xs text-slate-300">
                            📞 {user.phone || 'Chưa có SĐT'}
                          </td>

                          {/* Trạng thái */}
                          <td className="py-3 px-4">
                            {isLocked ? (
                              <span className="inline-flex items-center gap-1 whitespace-nowrap bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2.5 py-1 rounded-full text-[10px] font-bold">
                                🔒 Đã khóa
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 whitespace-nowrap bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2.5 py-1 rounded-full text-[10px] font-bold">
                                ✅ Hoạt động
                              </span>
                            )}
                          </td>

                          {/* Thao tác */}
                          <td className="py-3 px-4 text-center">
                            <div className="flex items-center justify-center gap-2">
                              {/* Nút Khóa / Mở khóa */}
                              {onToggleUserStatus && (
                                <button
                                  onClick={() => onToggleUserStatus(user.user_id || user.id, user.status)}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition shadow ${isLocked
                                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                    : 'bg-amber-600/30 hover:bg-amber-600 text-amber-300 hover:text-white border border-amber-500/40'
                                    }`}
                                  title={isLocked ? "Mở khóa tài khoản này" : "Khóa tài khoản này"}
                                >
                                  {isLocked ? '🔓 Mở Khóa' : '🔒 Khóa TK'}
                                </button>
                              )}

                              {/* Nút Xóa tài khoản */}
                              {onDeleteUserAccount && (
                                <button
                                  onClick={() => onDeleteUserAccount(user.user_id || user.id, user.email)}
                                  className="bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/30 px-2 py-1 rounded-lg text-[11px] font-bold transition"
                                  title="Xóa vĩnh viễn tài khoản này khỏi CSDL"
                                >
                                  🗑️ Xóa
                                </button>
                              )}
                            </div>
                          </td>

                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="6" className="text-center py-12 text-slate-400 italic">
                        Không tìm thấy tài khoản người dùng nào phù hợp!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

          </div>
        )}

        {/* MODAL THÊM TÀI KHOẢN MỚI (CHỈ DÀNH CHO ADMIN) */}
        {isAddUserModalOpen && isCurrentAdmin && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-700 w-full max-w-md p-6 rounded-2xl shadow-2xl space-y-4 animate-fade-in text-white">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <h3 className="font-black text-amber-400 text-base uppercase tracking-wide flex items-center gap-2">
                  <span>{newUserForm.role === 'ADMIN' ? '⚙️' : '➕'}</span>
                  {newUserForm.role === 'ADMIN' ? 'TẠO TÀI KHOẢN ADMIN MỚI' : 'THÊM TÀI KHOẢN MỚI'}
                </h3>
                <button
                  onClick={() => setIsAddUserModalOpen(false)}
                  className="text-slate-400 hover:text-white text-lg font-bold"
                >
                  ✕
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (onCreateUser) {
                    onCreateUser(newUserForm);
                    setIsAddUserModalOpen(false);
                    setNewUserForm({ email: '', fullName: '', phone: '', password: '', role: 'CUSTOMER' });
                  }
                }}
                className="space-y-3.5 text-xs font-semibold"
              >
                <div>
                  <label className="block text-slate-300 mb-1">Email Đăng Nhập (*):</label>
                  <input
                    type="email"
                    required
                    placeholder="vd: user@gmail.com"
                    value={newUserForm.email}
                    onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 mb-1">Họ & Tên (*):</label>
                  <input
                    type="text"
                    required
                    placeholder="vd: Nguyễn Văn A"
                    value={newUserForm.fullName}
                    onChange={(e) => setNewUserForm({ ...newUserForm, fullName: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 mb-1">Số Điện Thoại:</label>
                  <input
                    type="text"
                    placeholder="vd: 0912345678"
                    value={newUserForm.phone}
                    onChange={(e) => setNewUserForm({ ...newUserForm, phone: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 mb-1">Mật Khẩu Đăng Nhập (*):</label>
                  <input
                    type="password"
                    required
                    minLength={3}
                    placeholder="Nhập mật khẩu cho tài khoản..."
                    value={newUserForm.password}
                    onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 mb-1">Vai Trò Phân Quyền:</label>
                  <select
                    value={newUserForm.role}
                    onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="CUSTOMER">👤 KHÁCH HÀNG (CUSTOMER)</option>
                    {isCurrentAdmin && (
                      <option value="ADMIN">⚙️ QUẢN TRỊ VIÊN (ADMIN)</option>
                    )}
                  </select>
                  {newUserForm.role === 'ADMIN' && (
                    <p className="text-[11px] text-amber-400 mt-1.5 font-medium">
                      ⚠️ Tài khoản này khi đăng nhập ở form bình thường sẽ tự động vào trang Quản trị Admin.
                    </p>
                  )}
                </div>

                <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsAddUserModalOpen(false)}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-xl font-bold transition"
                  >
                    Hủy Bỏ
                  </button>
                  <button
                    type="submit"
                    className={`px-5 py-2 rounded-xl font-bold transition shadow text-white ${
                      newUserForm.role === 'ADMIN'
                        ? 'bg-red-600 hover:bg-red-700'
                        : 'bg-emerald-600 hover:bg-emerald-700'
                    }`}
                  >
                    {newUserForm.role === 'ADMIN' ? 'Tạo Tài Khoản Admin' : 'Tạo Tài Khoản'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}



      </div>

      {/* MODAL FORM THÊM / SỬA SẢN PHẨM */}
      <ProductFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSubmit={handleFormSubmit}
        editingProduct={editingProduct}
      />

      {/* MODAL XÁC NHẬN CHUNG */}
      <ConfirmModal
        isOpen={confirmState.isOpen}
        title={confirmState.title}
        message={confirmState.message}
        confirmColor={confirmState.confirmColor}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}

