import React, { useMemo, useState, useEffect } from 'react';
import { showToast } from '../utils/toast';
import { RevenueComboChart, RevenueDonutChart } from './RevenueCharts';
import { getAuthHeaders, apiUrl } from '../utils/authFetch';

const formatCurrency = (val) => `${Math.round(Number(val || 0)).toLocaleString('vi-VN')} đ`;

const buildContinuousSeries = (chartBuckets, chartMode, endDateStr) => {
  const keys = Array.from(chartBuckets.keys()).sort();
  const anchor = endDateStr
    ? new Date(`${endDateStr}T00:00:00`)
    : (keys.length > 0
      ? new Date(`${keys[keys.length - 1]}${chartMode === 'MONTHLY' ? '-01' : ''}T00:00:00`)
      : new Date());

  const result = [];
  if (chartMode === 'DAILY') {
    const windowDays = 10;
    for (let i = windowDays - 1; i >= 0; i -= 1) {
      const d = new Date(anchor);
      d.setDate(anchor.getDate() - i);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const key = `${y}-${m}-${day}`;
      result.push(chartBuckets.get(key) || { key, collected: 0, pending: 0, count: 0 });
    }
    return result;
  }

  const windowMonths = 6;
  for (let i = windowMonths - 1; i >= 0; i -= 1) {
    const d = new Date(anchor.getFullYear(), anchor.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    result.push(chartBuckets.get(key) || { key, collected: 0, pending: 0, count: 0 });
  }
  return result;
};

const toLocalDateKey = (dateVal) => {
  const d = dateVal ? new Date(dateVal) : new Date();
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const getOrderFinancials = (ord) => {
  const isDeposit = (ord.order_type || '').toUpperCase() === 'DEPOSIT';
  const status = (ord.status || 'pending').toLowerCase();
  const totalAmount = Number(ord.total_amount || 0);
  const depositAmount = Number(ord.deposit_amount || 0);

  if (status === 'cancelled') {
    return { isDeposit, status, orderValue: totalAmount, collected: 0, pending: 0 };
  }

  if (status === 'completed') {
    return { isDeposit, status, orderValue: totalAmount, collected: totalAmount, pending: 0 };
  }

  if (isDeposit) {
    const paidDeposit = status === 'deposited' || status === 'confirmed' ? depositAmount : 0;
    const remaining = Math.max(totalAmount - paidDeposit, 0);
    return { isDeposit, status, orderValue: totalAmount, collected: paidDeposit, pending: remaining };
  }

  return { isDeposit, status, orderValue: totalAmount, collected: 0, pending: totalAmount };
};

const STATUS_META = {
  completed: { label: '🎉 Hoàn thành', color: 'bg-emerald-500', badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
  deposited: { label: '💳 Đã đặt cọc', color: 'bg-amber-500', badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
  confirmed: { label: '✅ Đã xác nhận', color: 'bg-sky-500', badge: 'bg-sky-500/20 text-sky-300 border-sky-500/30' },
  shipping: { label: '🚚 Đang giao hàng', color: 'bg-purple-500', badge: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
  pending: { label: '⏳ Chờ duyệt', color: 'bg-slate-400', badge: 'bg-slate-500/20 text-slate-300 border-slate-500/30' },
  cancelled: { label: '❌ Đã hủy', color: 'bg-red-500', badge: 'bg-red-500/20 text-red-300 border-red-500/30' }
};

export default function RevenueStatsTab({ orders = [], onRefreshOrders }) {
  const [datePreset, setDatePreset] = useState('ALL'); // 'ALL' | 'TODAY' | '7D' | 'MONTH' | 'CUSTOM'
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL'); // 'ALL' | 'PARTS' | 'DEPOSIT'
  const [chartMode, setChartMode] = useState('DAILY'); // 'DAILY' | 'MONTHLY'
  const [dbSynced, setDbSynced] = useState(false);

  const applyPreset = (preset) => {
    setDatePreset(preset);
    const today = new Date();
    const todayStr = toLocalDateKey(today);

    if (preset === 'ALL') {
      setFromDate('');
      setToDate('');
    } else if (preset === 'TODAY') {
      setFromDate(todayStr);
      setToDate(todayStr);
    } else if (preset === '7D') {
      const prev = new Date(today);
      prev.setDate(today.getDate() - 6);
      setFromDate(toLocalDateKey(prev));
      setToDate(todayStr);
    } else if (preset === 'MONTH') {
      const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
      setFromDate(toLocalDateKey(firstDay));
      setToDate(todayStr);
    }
  };

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (fromDate) params.set('from', fromDate);
    if (toDate) params.set('to', toDate);
    if (typeFilter !== 'ALL') params.set('orderType', typeFilter);

    fetch(apiUrl(`/api/orders/admin/revenue?${params.toString()}`), {
      headers: getAuthHeaders()
    })
      .then((res) => res.json())
      .then((data) => {
        if (active && data?.success) {
          setDbSynced(true);
        }
      })
      .catch(() => {
        if (active) setDbSynced(false);
      });

    return () => {
      active = false;
    };
  }, [fromDate, toDate, typeFilter, orders.length]);

  const filteredOrders = useMemo(() => {
    return orders.filter((ord) => {
      const isDeposit = (ord.order_type || '').toUpperCase() === 'DEPOSIT';
      if (typeFilter === 'DEPOSIT' && !isDeposit) return false;
      if (typeFilter === 'PARTS' && isDeposit) return false;

      if (fromDate || toDate) {
        const ordDate = toLocalDateKey(ord.created_at);
        if (!ordDate) return false;
        if (fromDate && ordDate < fromDate) return false;
        if (toDate && ordDate > toDate) return false;
      }
      return true;
    });
  }, [orders, typeFilter, fromDate, toDate]);

  const stats = useMemo(() => {
    let totalCollected = 0;
    let completedRevenue = 0;
    let activeDepositCollected = 0;
    let pendingPartsRevenue = 0;
    let remainingDepositBalance = 0;
    let completedCount = 0;
    let cancelledCount = 0;
    let depositOrderCount = 0;
    let partsOrderCount = 0;
    let partsRevenueValue = 0;
    let depositBikeValue = 0;

    const statusBreakdown = {
      completed: { count: 0, amount: 0 },
      deposited: { count: 0, amount: 0 },
      confirmed: { count: 0, amount: 0 },
      shipping: { count: 0, amount: 0 },
      pending: { count: 0, amount: 0 },
      cancelled: { count: 0, amount: 0 }
    };

    const productMap = new Map();
    const chartBuckets = new Map();

    filteredOrders.forEach((ord) => {
      const { isDeposit, status, orderValue, collected, pending } = getOrderFinancials(ord);

      if (statusBreakdown[status]) {
        statusBreakdown[status].count += 1;
        statusBreakdown[status].amount += isDeposit && status !== 'completed'
          ? Number(ord.deposit_amount || 0)
          : orderValue;
      }

      if (status === 'cancelled') {
        cancelledCount += 1;
        return;
      }

      totalCollected += collected;
      if (status === 'completed') {
        completedRevenue += orderValue;
        completedCount += 1;
      } else if (isDeposit) {
        activeDepositCollected += collected;
        remainingDepositBalance += pending;
      } else {
        pendingPartsRevenue += pending;
      }

      if (isDeposit) {
        depositOrderCount += 1;
        depositBikeValue += collected;
      } else {
        partsOrderCount += 1;
        partsRevenueValue += collected + pending;
      }

      const dateKey = toLocalDateKey(ord.created_at) || toLocalDateKey(new Date());
      const bucketKey = chartMode === 'MONTHLY' ? dateKey.slice(0, 7) : dateKey;
      const prevBucket = chartBuckets.get(bucketKey) || {
        key: bucketKey,
        collected: 0,
        pending: 0,
        count: 0
      };
      prevBucket.collected += collected;
      prevBucket.pending += pending;
      prevBucket.count += 1;
      chartBuckets.set(bucketKey, prevBucket);

      if (Array.isArray(ord.items)) {
        ord.items.forEach((it) => {
          const name = it.product_name || it.name || 'Sản phẩm';
          const qty = Number(it.quantity || 1);
          const unitPrice = Number(it.unit_price || it.price || 0);
          const lineValue = unitPrice > 0 ? unitPrice * qty : orderValue;
          const prevProd = productMap.get(name) || { name, qty: 0, orders: 0, grossValue: 0 };
          prevProd.qty += qty;
          prevProd.orders += 1;
          prevProd.grossValue += lineValue;
          productMap.set(name, prevProd);
        });
      }
    });

    const activeOrdersCount = filteredOrders.length - cancelledCount;
    const totalPending = pendingPartsRevenue + remainingDepositBalance;
    const completionRate = filteredOrders.length > 0
      ? Math.round((completedCount / filteredOrders.length) * 100)
      : 0;
    const avgOrderValue = activeOrdersCount > 0
      ? Math.round((totalCollected + pendingPartsRevenue) / activeOrdersCount)
      : 0;

    const sortedSeries = buildContinuousSeries(chartBuckets, chartMode, toDate);

    const topProducts = Array.from(productMap.values())
      .sort((a, b) => b.grossValue - a.grossValue || b.qty - a.qty)
      .slice(0, 6);

    return {
      totalCollected,
      completedRevenue,
      activeDepositCollected,
      pendingPartsRevenue,
      remainingDepositBalance,
      totalPending,
      completedCount,
      cancelledCount,
      activeOrdersCount,
      completionRate,
      avgOrderValue,
      depositOrderCount,
      partsOrderCount,
      partsRevenueValue,
      depositBikeValue,
      statusBreakdown,
      series: sortedSeries,
      topProducts
    };
  }, [filteredOrders, chartMode, toDate]);

  const handleExportCSV = () => {
    if (filteredOrders.length === 0) {
      showToast('Không có dữ liệu đơn hàng để xuất báo cáo!', 'error');
      return;
    }

    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const headers = [
      'Mã đơn',
      'Ngày đặt',
      'Khách hàng',
      'SĐT',
      'Loại đơn',
      'Trạng thái',
      'Giá trị đơn (VNĐ)',
      'Đã thực thu (VNĐ)',
      'Còn lại chờ thu (VNĐ)'
    ];

    const rows = filteredOrders.map((ord) => {
      const { isDeposit, status, orderValue, collected, pending } = getOrderFinancials(ord);
      return [
        ord.order_code || ord.order_id || ord.id,
        ord.created_at ? new Date(ord.created_at).toLocaleString('vi-VN') : '',
        ord.customer_name || ord.full_name || 'Khách vãng lai',
        ord.customer_phone || ord.phone || '',
        isDeposit ? 'Đặt cọc xe' : 'Phụ tùng / Phụ kiện',
        status,
        orderValue,
        collected,
        pending
      ].map(escapeCsv).join(',');
    });

    const summaryLines = [
      '',
      [escapeCsv('TỔNG THỰC THU ĐÃ NHẬN'), stats.totalCollected].join(','),
      [escapeCsv('DOANH THU ĐƠN HOÀN THÀNH'), stats.completedRevenue].join(','),
      [escapeCsv('TIỀN CỌC ĐANG GIỮ'), stats.activeDepositCollected].join(','),
      [escapeCsv('CHỜ THU / ĐANG GIAO'), stats.totalPending].join(',')
    ];

    const csvContent = '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows, ...summaryLines].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bao-cao-doanh-thu-${toLocalDateKey(new Date())}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Đã xuất báo cáo doanh thu CSV thành công!', 'success');
  };

  return (
    <div className="space-y-6">
      {/* HEADER & BỘ LỌC */}
      <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h3 className="font-black text-white text-base uppercase tracking-wide flex items-center gap-2">
              <span>📊</span> BÁO CÁO & THỐNG KÊ DOANH THU
            </h3>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
              dbSynced
                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
            }`}>
              {dbSynced ? '● Đồng bộ PostgreSQL' : '● Tính trực tiếp từ đơn hàng'}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Tổng hợp doanh thu thực thu (đơn hoàn thành + tiền đặt cọc), công nợ chờ thu và sản phẩm bán chạy.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'ALL', label: 'Tất cả' },
            { id: 'TODAY', label: 'Hôm nay' },
            { id: '7D', label: '7 ngày' },
            { id: 'MONTH', label: 'Tháng này' },
            { id: 'CUSTOM', label: 'Tùy chọn' }
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition border ${
                datePreset === p.id
                  ? 'bg-red-600 text-white border-red-500 shadow'
                  : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
            >
              {p.label}
            </button>
          ))}

          {(datePreset === 'CUSTOM' || fromDate || toDate) && (
            <div className="flex items-center gap-1.5 bg-slate-900 px-2.5 py-1 rounded-xl border border-slate-700">
              <input
                type="date"
                value={fromDate}
                onChange={(e) => {
                  setDatePreset('CUSTOM');
                  setFromDate(e.target.value);
                }}
                className="bg-transparent text-xs text-white focus:outline-none"
                title="Từ ngày"
              />
              <span className="text-slate-500 text-xs">→</span>
              <input
                type="date"
                value={toDate}
                onChange={(e) => {
                  setDatePreset('CUSTOM');
                  setToDate(e.target.value);
                }}
                className="bg-transparent text-xs text-white focus:outline-none"
                title="Đến ngày"
              />
            </div>
          )}

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-xl text-xs px-3 py-1.5 text-slate-200 font-semibold focus:outline-none"
          >
            <option value="ALL">Tất cả loại đơn</option>
            <option value="PARTS">Phụ tùng & Phụ kiện</option>
            <option value="DEPOSIT">Đặt cọc Xe máy</option>
          </select>

          {onRefreshOrders && (
            <button
              type="button"
              onClick={onRefreshOrders}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition flex items-center gap-1 shadow"
            >
              <span>🔄</span> Làm mới
            </button>
          )}

          <button
            type="button"
            onClick={handleExportCSV}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition flex items-center gap-1 shadow"
          >
            <span>📥</span> Xuất CSV
          </button>
        </div>
      </div>

      {/* 4 THẺ KPI DOANH THU */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-slate-800 p-5 rounded-2xl border border-emerald-500/30 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
              💰 Tổng Thực Thu (Đã Nhận)
            </span>
            <span className="bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded-lg text-[10px] font-bold">
              Tiền mặt / QR
            </span>
          </div>
          <p className="text-2xl font-black text-white mt-2">{formatCurrency(stats.totalCollected)}</p>
          <p className="text-[11px] text-slate-400 mt-1.5">
            Gồm <strong className="text-emerald-300">{formatCurrency(stats.completedRevenue)}</strong> hoàn thành +{' '}
            <strong className="text-amber-300">{formatCurrency(stats.activeDepositCollected)}</strong> tiền cọc giữ xe
          </p>
        </div>

        <div className="bg-slate-800 p-5 rounded-2xl border border-amber-500/30 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
              🎉 Doanh Thu Hoàn Thành
            </span>
            <span className="bg-amber-500/15 text-amber-300 px-2 py-0.5 rounded-lg text-[10px] font-bold">
              {stats.completedCount} đơn
            </span>
          </div>
          <p className="text-2xl font-black text-amber-400 mt-2">{formatCurrency(stats.completedRevenue)}</p>
          <p className="text-[11px] text-slate-400 mt-1.5">
            Đơn đã bàn giao xe / giao hàng thành công (`completed`)
          </p>
        </div>

        <div className="bg-slate-800 p-5 rounded-2xl border border-sky-500/30 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-sky-400 uppercase tracking-wider">
              ⏳ Chờ Thu / Đang Xử Lý
            </span>
            <span className="bg-sky-500/15 text-sky-300 px-2 py-0.5 rounded-lg text-[10px] font-bold">
              Dự kiến thu
            </span>
          </div>
          <p className="text-2xl font-black text-sky-400 mt-2">{formatCurrency(stats.totalPending)}</p>
          <p className="text-[11px] text-slate-400 mt-1.5">
            COD đang giao/chờ duyệt: <strong className="text-slate-200">{formatCurrency(stats.pendingPartsRevenue)}</strong> • Còn lại xe cọc:{' '}
            <strong className="text-slate-200">{formatCurrency(stats.remainingDepositBalance)}</strong>
          </p>
        </div>

        <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-purple-400 uppercase tracking-wider">
              📈 Hiệu Suất Đơn Hàng
            </span>
            <span className="bg-purple-500/15 text-purple-300 px-2 py-0.5 rounded-lg text-[10px] font-bold">
              {stats.completionRate}% hoàn tất
            </span>
          </div>
          <p className="text-2xl font-black text-white mt-2">{formatCurrency(stats.avgOrderValue)}</p>
          <p className="text-[11px] text-slate-400 mt-1.5">
            TB/đơn hợp lệ ({stats.activeOrdersCount} đơn •{' '}
            <span className="text-red-400 font-semibold">{stats.cancelledCount} đã hủy</span>)
          </p>
        </div>
      </div>

      {/* BIỂU ĐỒ XU HƯỚNG DOANH THU THEO NGÀY / THÁNG */}
      <RevenueComboChart
        series={stats.series}
        chartMode={chartMode}
        setChartMode={setChartMode}
      />

      {/* PHÂN BỔ THEO TRẠNG THÁI & TOP SẢN PHẨM BÁN CHẠY */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CỘT TRÁI: PHÂN BỔ TRẠNG THÁI & LOẠI ĐƠN */}
        <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 space-y-5">
          <h4 className="font-black text-white text-sm uppercase tracking-wider">
            🧾 Phân Bổ Theo Loại Đơn & Trạng Thái
          </h4>

          <RevenueDonutChart
            completedRevenue={stats.completedRevenue}
            activeDepositCollected={stats.activeDepositCollected}
            totalPending={stats.totalPending}
          />

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-700">
              <p className="text-[11px] font-bold text-sky-400 uppercase">🔧 Đơn Phụ Tùng / COD</p>
              <p className="text-lg font-black text-white mt-1">{stats.partsOrderCount} đơn</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Giá trị: <strong className="text-slate-200">{formatCurrency(stats.partsRevenueValue)}</strong>
              </p>
            </div>
            <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-700">
              <p className="text-[11px] font-bold text-amber-400 uppercase">🏍️ Đơn Đặt Cọc Xe</p>
              <p className="text-lg font-black text-white mt-1">{stats.depositOrderCount} đơn</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Đã thu: <strong className="text-emerald-400">{formatCurrency(stats.depositBikeValue)}</strong>
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-1">
            {Object.entries(STATUS_META).map(([key, meta]) => {
              const info = stats.statusBreakdown[key] || { count: 0, amount: 0 };
              const pct = filteredOrders.length > 0
                ? Math.round((info.count / filteredOrders.length) * 100)
                : 0;
              return (
                <div key={key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-200">{meta.label}</span>
                    <span className="text-slate-400 font-mono">
                      <strong className="text-white">{info.count}</strong> đơn ({pct}%) •{' '}
                      <strong className="text-amber-300">{formatCurrency(info.amount)}</strong>
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                    <div style={{ width: `${pct}%` }} className={`h-full ${meta.color} rounded-full transition-all`} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CỘT PHẢI: TOP SẢN PHẨM / XE BÁN CHẠY */}
        <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 space-y-4">
          <h4 className="font-black text-white text-sm uppercase tracking-wider">
            🏆 Top Sản Phẩm / Xe Doanh Số Cao Nhất
          </h4>

          {stats.topProducts.length > 0 ? (
            <div className="space-y-3">
              {stats.topProducts.map((prod, idx) => (
                <div
                  key={prod.name}
                  className="bg-slate-900/70 border border-slate-700/80 rounded-xl p-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${
                      idx === 0
                        ? 'bg-amber-500 text-slate-950'
                        : idx === 1
                          ? 'bg-slate-300 text-slate-950'
                          : idx === 2
                            ? 'bg-amber-700 text-white'
                            : 'bg-slate-800 text-slate-300 border border-slate-700'
                    }`}>
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{prod.name}</p>
                      <p className="text-[11px] text-slate-400">
                        SL: <strong className="text-sky-400">{prod.qty}</strong> • {prod.orders} đơn hàng
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-black text-emerald-400">{formatCurrency(prod.grossValue)}</p>
                    <p className="text-[10px] text-slate-500">Tổng giá trị</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center text-slate-400 text-xs italic border border-dashed border-slate-700 rounded-xl">
              Chưa có sản phẩm nào được đặt trong khoảng thời gian này.
            </div>
          )}
        </div>
      </div>

      {/* BẢNG CHI TIẾT DÒNG TIỀN ĐƠN HÀNG */}
      <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-black text-white text-sm uppercase tracking-wider">
            📑 Chi Tiết Doanh Thu Theo Từng Đơn Hàng ({filteredOrders.length} đơn)
          </h4>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-700">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900 text-slate-400 uppercase font-black tracking-wider text-[11px] border-b border-slate-700">
              <tr>
                <th className="py-3 px-4">Mã Đơn & Ngày</th>
                <th className="py-3 px-4">Khách Hàng</th>
                <th className="py-3 px-4">Loại Đơn</th>
                <th className="py-3 px-4">Trạng Thái</th>
                <th className="py-3 px-4 text-right">Giá Trị Đơn</th>
                <th className="py-3 px-4 text-right">Đã Thực Thu</th>
                <th className="py-3 px-4 text-right">Còn Lại</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/60 font-medium">
              {filteredOrders.length > 0 ? (
                filteredOrders.map((ord, idx) => {
                  const { isDeposit, status, orderValue, collected, pending } = getOrderFinancials(ord);
                  const meta = STATUS_META[status] || STATUS_META.pending;

                  return (
                    <tr key={ord.order_id || ord.id || idx} className="hover:bg-slate-700/40 transition">
                      <td className="py-3 px-4">
                        <p className="font-mono font-black text-amber-400">
                          #{ord.order_code || ord.order_id || ord.id}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {ord.created_at ? new Date(ord.created_at).toLocaleString('vi-VN') : 'N/A'}
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-bold text-white">{ord.customer_name || ord.full_name || 'Khách hàng'}</p>
                        <p className="text-[10px] text-slate-400">{ord.customer_phone || ord.phone || ''}</p>
                      </td>
                      <td className="py-3 px-4">
                        {isDeposit ? (
                          <span className="inline-flex items-center gap-1 whitespace-nowrap bg-amber-500/15 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded text-[10px] font-bold">
                            🏍️ Đặt cọc xe
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 whitespace-nowrap bg-sky-500/15 text-sky-300 border border-sky-500/30 px-2 py-0.5 rounded text-[10px] font-bold">
                            🔧 Phụ tùng
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center gap-1 whitespace-nowrap px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${meta.badge}`}>
                          {meta.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-200">
                        {formatCurrency(orderValue)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-black text-emerald-400">
                        {formatCurrency(collected)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-amber-300">
                        {formatCurrency(pending)}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-slate-400 italic">
                    Không có đơn hàng nào khớp với bộ lọc hiện tại.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
