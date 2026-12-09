import React, { useMemo, useState } from 'react';

const STATUS_BADGES = {
  pending: {
    label: '⏳ Chờ duyệt',
    cls: 'bg-amber-500/20 text-amber-300 border-amber-500/30'
  },
  confirmed: {
    label: '✅ Đã xác nhận',
    cls: 'bg-sky-500/20 text-sky-300 border-sky-500/30'
  },
  completed: {
    label: '🎉 Đã hoàn thành',
    cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
  },
  cancelled: {
    label: '❌ Đã hủy',
    cls: 'bg-red-500/20 text-red-400 border-red-500/30 line-through'
  }
};

export default function AppointmentsAdminTab({
  appointments = [],
  onRefreshAppointments,
  onUpdateAppointmentStatus,
  onDeleteAppointment
}) {
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [branchFilter, setBranchFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const branches = useMemo(() => {
    const set = new Set(appointments.map((a) => a.showroom_branch).filter(Boolean));
    return Array.from(set);
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return appointments.filter((apt) => {
      const typeMatch = typeFilter === 'ALL' || (apt.booking_type || 'MAINTENANCE').toUpperCase() === typeFilter;
      const statusMatch = statusFilter === 'ALL' || (apt.status || 'pending').toLowerCase() === statusFilter;
      const branchMatch = branchFilter === 'ALL' || apt.showroom_branch === branchFilter;
      const searchMatch = !q ||
        (apt.appointment_code && apt.appointment_code.toLowerCase().includes(q)) ||
        (apt.customer_name && apt.customer_name.toLowerCase().includes(q)) ||
        (apt.customer_phone && apt.customer_phone.toLowerCase().includes(q)) ||
        (apt.service_or_bike && apt.service_or_bike.toLowerCase().includes(q));
      return typeMatch && statusMatch && branchMatch && searchMatch;
    });
  }, [appointments, typeFilter, statusFilter, branchFilter, searchQuery]);

  const counts = useMemo(() => {
    return appointments.reduce(
      (acc, apt) => {
        const st = (apt.status || 'pending').toLowerCase();
        acc.total += 1;
        if (st === 'pending') acc.pending += 1;
        else if (st === 'confirmed') acc.confirmed += 1;
        else if (st === 'completed') acc.completed += 1;
        return acc;
      },
      { total: 0, pending: 0, confirmed: 0, completed: 0 }
    );
  }, [appointments]);

  const formatDate = (val) => {
    if (!val) return 'N/A';
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return String(val);
    return d.toLocaleDateString('vi-VN');
  };

  return (
    <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 space-y-5">
      {/* 4 THẺ KPI LỊCH HẸN */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/70 p-4 rounded-xl border border-slate-700">
          <p className="text-[10px] font-bold text-slate-400 uppercase">📅 TỔNG LỊCH HẸN</p>
          <p className="text-xl font-black text-white mt-1">{counts.total} <span className="text-xs font-normal text-slate-400">lịch</span></p>
        </div>
        <div className="bg-slate-900/70 p-4 rounded-xl border border-amber-500/30">
          <p className="text-[10px] font-bold text-amber-400 uppercase">⏳ CHỜ DUYỆT</p>
          <p className="text-xl font-black text-amber-400 mt-1">{counts.pending} <span className="text-xs font-normal text-slate-400">lịch</span></p>
        </div>
        <div className="bg-slate-900/70 p-4 rounded-xl border border-sky-500/30">
          <p className="text-[10px] font-bold text-sky-400 uppercase">✅ ĐÃ XÁC NHẬN</p>
          <p className="text-xl font-black text-sky-400 mt-1">{counts.confirmed} <span className="text-xs font-normal text-slate-400">lịch</span></p>
        </div>
        <div className="bg-slate-900/70 p-4 rounded-xl border border-emerald-500/30">
          <p className="text-[10px] font-bold text-emerald-400 uppercase">🎉 ĐÃ HOÀN THÀNH</p>
          <p className="text-xl font-black text-emerald-400 mt-1">{counts.completed} <span className="text-xs font-normal text-slate-400">lịch</span></p>
        </div>
      </div>

      {/* THANH TÁC VỤ & BỘ LỌC */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-700 pb-4">
        <div>
          <h3 className="font-black text-white text-base uppercase tracking-wide flex items-center gap-2">
            <span>📅</span> QUẢN LÝ & DUYỆT LỊCH HẸN BẢO DƯỠNG / LÁI THỬ
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Duyệt yêu cầu đặt lịch bảo dưỡng xe và lái thử xe tại các chi nhánh Showroom.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onRefreshAppointments && (
            <button
              type="button"
              onClick={onRefreshAppointments}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-2 rounded-xl transition flex items-center gap-1 shadow"
            >
              <span>🔄</span> Tải Lại
            </button>
          )}

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-xl text-xs px-3 py-2 text-slate-200 font-semibold focus:outline-none"
          >
            <option value="ALL">-- Tất cả loại lịch --</option>
            <option value="MAINTENANCE">🛠️ Bảo dưỡng / Sửa chữa</option>
            <option value="TEST_RIDE">🏍️ Lái thử xe Showroom</option>
          </select>

          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-xl text-xs px-3 py-2 text-slate-200 font-semibold focus:outline-none"
          >
            <option value="ALL">-- Tất cả chi nhánh --</option>
            {branches.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-xl text-xs px-3 py-2 text-slate-200 font-semibold focus:outline-none"
          >
            <option value="ALL">-- Tất cả trạng thái --</option>
            <option value="pending">⏳ Chờ duyệt</option>
            <option value="confirmed">✅ Đã xác nhận</option>
            <option value="completed">🎉 Đã hoàn thành</option>
            <option value="cancelled">❌ Đã hủy</option>
          </select>

          <input
            type="text"
            placeholder="Tìm mã lịch, tên khách, SĐT..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-xl text-xs px-3 py-2 text-white focus:outline-none focus:border-amber-400 w-52"
          />
        </div>
      </div>

      {/* BẢNG DANH SÁCH LỊCH HẸN */}
      <div className="overflow-x-auto rounded-xl border border-slate-700">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-900 text-slate-400 uppercase font-black tracking-wider text-[11px] border-b border-slate-700">
            <tr>
              <th className="py-3 px-4">Mã Lịch & Ngày Giờ Hẹn</th>
              <th className="py-3 px-4">Khách Hàng</th>
              <th className="py-3 px-4">Loại & Nội Dung Đặt Hẹn</th>
              <th className="py-3 px-4">Chi Nhánh Showroom</th>
              <th className="py-3 px-4">Trạng Thái</th>
              <th className="py-3 px-4 text-center">Thao Tác Duyệt</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/60 font-medium">
            {filteredAppointments.length > 0 ? (
              filteredAppointments.map((apt, idx) => {
                const isTestRide = (apt.booking_type || '').toUpperCase() === 'TEST_RIDE';
                const statusKey = (apt.status || 'pending').toLowerCase();
                const badge = STATUS_BADGES[statusKey] || STATUS_BADGES.pending;

                return (
                  <tr key={apt.appointment_id || idx} className="hover:bg-slate-700/40 transition">
                    <td className="py-3 px-4">
                      <p className="font-mono font-black text-amber-400 text-sm">
                        #{apt.appointment_code || apt.appointment_id}
                      </p>
                      <p className="text-xs font-bold text-white mt-0.5">
                        📅 {formatDate(apt.appointment_date)} • ⏰ {apt.appointment_time}
                      </p>
                    </td>

                    <td className="py-3 px-4">
                      <p className="font-bold text-white">{apt.customer_name}</p>
                      <p className="text-[11px] text-sky-400 font-mono">📞 {apt.customer_phone}</p>
                      {apt.customer_email && (
                        <p className="text-[10px] text-slate-400">{apt.customer_email}</p>
                      )}
                    </td>

                    <td className="py-3 px-4 max-w-xs">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-black uppercase mb-1 border ${
                        isTestRide
                          ? 'bg-red-500/20 text-red-300 border-red-500/30'
                          : 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                      }`}>
                        {isTestRide ? '🏍️ Lái thử xe' : '🛠️ Bảo dưỡng / Sửa chữa'}
                      </span>
                      <p className="font-bold text-slate-100">{apt.service_or_bike}</p>
                      {apt.bike_plate_or_model && (
                        <p className="text-[11px] text-amber-300 mt-0.5">Xe / Biển số: {apt.bike_plate_or_model}</p>
                      )}
                      {apt.note && (
                        <p className="text-[10px] text-slate-400 italic mt-0.5">Ghi chú: {apt.note}</p>
                      )}
                    </td>

                    <td className="py-3 px-4 text-xs text-slate-200 font-semibold">
                      📍 {apt.showroom_branch}
                    </td>

                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1 whitespace-nowrap px-2.5 py-1 rounded-full text-[10px] font-bold border ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <div className="flex flex-wrap items-center justify-center gap-1.5">
                        {statusKey === 'pending' && onUpdateAppointmentStatus && (
                          <button
                            type="button"
                            onClick={() => onUpdateAppointmentStatus(apt.appointment_id, 'confirmed')}
                            className="bg-sky-600 hover:bg-sky-700 text-white px-2.5 py-1 rounded-lg text-[11px] font-bold transition shadow"
                          >
                            ✅ Duyệt
                          </button>
                        )}
                        {(statusKey === 'pending' || statusKey === 'confirmed') && onUpdateAppointmentStatus && (
                          <button
                            type="button"
                            onClick={() => onUpdateAppointmentStatus(apt.appointment_id, 'completed')}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded-lg text-[11px] font-bold transition shadow"
                          >
                            🎉 Hoàn tất
                          </button>
                        )}
                        {statusKey !== 'cancelled' && statusKey !== 'completed' && onUpdateAppointmentStatus && (
                          <button
                            type="button"
                            onClick={() => onUpdateAppointmentStatus(apt.appointment_id, 'cancelled')}
                            className="bg-amber-600/25 hover:bg-amber-600 text-amber-300 hover:text-white border border-amber-500/40 px-2 py-1 rounded-lg text-[11px] font-bold transition"
                          >
                            Hủy
                          </button>
                        )}
                        {onDeleteAppointment && (
                          <button
                            type="button"
                            onClick={() => onDeleteAppointment(apt.appointment_id)}
                            className="bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/30 px-2 py-1 rounded-lg text-[11px] font-bold transition"
                            title="Xóa lịch hẹn khỏi CSDL"
                          >
                            🗑️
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
                  Chưa có lịch hẹn nào phù hợp với bộ lọc!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
