import React, { useState } from 'react';

const formatCurrency = (val) => `${Math.round(Number(val || 0)).toLocaleString('vi-VN')} đ`;

const formatShortMoney = (val) => {
  const num = Number(val || 0);
  if (num === 0) return '0';
  if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(1).replace(/\.0$/, '')} tỷ`;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, '')} tr`;
  if (num >= 1_000) return `${Math.round(num / 1_000)}k`;
  return `${num}`;
};

const getNiceMax = (rawMax) => {
  if (rawMax <= 0) return 10_000_000;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawMax)));
  const residual = rawMax / magnitude;
  let niceFactor = 10;
  if (residual <= 1) niceFactor = 1;
  else if (residual <= 2) niceFactor = 2;
  else if (residual <= 2.5) niceFactor = 2.5;
  else if (residual <= 5) niceFactor = 5;
  else if (residual <= 8) niceFactor = 8;
  return niceFactor * magnitude;
};

const formatAxisLabel = (key, chartMode) => {
  if (!key) return '';
  if (chartMode === 'DAILY') {
    const [, m, d] = key.split('-');
    return `${d}/${m}`;
  }
  const [y, m] = key.split('-');
  return `T${Number(m)}/${y.slice(2)}`;
};

export function RevenueComboChart({
  series = [],
  chartMode = 'DAILY',
  setChartMode
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const maxRaw = Math.max(0, ...series.map((d) => Math.max(d.collected, d.pending, d.collected + d.pending)));
  const niceMax = getNiceMax(maxRaw);

  const svgWidth = 840;
  const svgHeight = 320;
  const padLeft = 64;
  const padRight = 24;
  const padTop = 28;
  const padBottom = 42;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
    ratio,
    value: niceMax * ratio,
    y: padTop + plotH * (1 - ratio)
  }));

  const count = Math.max(series.length, 1);
  const slotW = plotW / count;
  const barW = Math.min(20, Math.max(8, slotW * 0.26));
  const gap = Math.min(6, Math.max(2, barW * 0.22));

  const points = series.map((item, idx) => {
    const cx = padLeft + slotW * idx + slotW / 2;
    const total = item.collected + item.pending;
    const totalY = padTop + plotH * (1 - Math.min(total / niceMax, 1));
    const collectedH = (item.collected / niceMax) * plotH;
    const pendingH = (item.pending / niceMax) * plotH;
    return { ...item, idx, cx, total, totalY, collectedH, pendingH };
  });

  const linePath = points
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.cx.toFixed(1)} ${pt.totalY.toFixed(1)}`)
    .join(' ');

  const areaPath = points.length > 0
    ? `${linePath} L ${points[points.length - 1].cx.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${points[0].cx.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
    : '';

  const peakItem = points.reduce(
    (best, cur) => (cur.total > (best?.total || -1) ? cur : best),
    null
  );
  const nonZeroCount = points.filter((p) => p.total > 0).length;
  const totalInPeriod = points.reduce((sum, p) => sum + p.total, 0);
  const avgInPeriod = nonZeroCount > 0 ? totalInPeriod / nonZeroCount : 0;

  const activePoint = hoveredIdx !== null ? points[hoveredIdx] : null;

  return (
    <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 space-y-4 shadow-lg">
      {/* Header + Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="font-black text-white text-sm uppercase tracking-wider flex items-center gap-2">
            <span>📈</span> Biểu Đồ Xu Hướng Doanh Thu {chartMode === 'DAILY' ? 'Theo Ngày' : 'Theo Tháng'}
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">
            Cột đôi đối chiếu Thực thu vs Chờ thu kết hợp đường xu hướng tổng doanh số.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-3 h-3 rounded-sm bg-emerald-500 inline-block" /> Thực thu
            </span>
            <span className="flex items-center gap-1.5 text-amber-400">
              <span className="w-3 h-3 rounded-sm bg-amber-500 inline-block" /> Chờ thu
            </span>
            <span className="flex items-center gap-1.5 text-sky-400">
              <span className="w-4 h-0.5 bg-sky-400 inline-block rounded-full" /> Tổng giá trị
            </span>
          </div>

          <div className="bg-slate-900 p-1 rounded-xl border border-slate-700 flex text-xs font-bold">
            <button
              type="button"
              onClick={() => setChartMode('DAILY')}
              className={`px-3 py-1 rounded-lg transition ${
                chartMode === 'DAILY' ? 'bg-red-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Theo Ngày
            </button>
            <button
              type="button"
              onClick={() => setChartMode('MONTHLY')}
              className={`px-3 py-1 rounded-lg transition ${
                chartMode === 'MONTHLY' ? 'bg-red-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Theo Tháng
            </button>
          </div>
        </div>
      </div>

      {/* Quick Insight Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-900/70 border border-slate-700/80 rounded-xl p-3 text-xs">
        <div className="flex items-center justify-between sm:block px-2">
          <span className="text-[10px] font-bold uppercase text-slate-400">🏆 Cao Điểm Trong Kỳ</span>
          <p className="font-black text-amber-400 mt-0.5">
            {peakItem && peakItem.total > 0
              ? `${formatCurrency(peakItem.total)} (${formatAxisLabel(peakItem.key, chartMode)})`
              : 'Chưa có phát sinh'}
          </p>
        </div>
        <div className="flex items-center justify-between sm:block px-2 sm:border-l sm:border-slate-700/80">
          <span className="text-[10px] font-bold uppercase text-slate-400">
            📊 Trung Bình / {chartMode === 'DAILY' ? 'Ngày Có Đơn' : 'Tháng Có Đơn'}
          </span>
          <p className="font-black text-sky-400 mt-0.5">{formatCurrency(avgInPeriod)}</p>
        </div>
        <div className="flex items-center justify-between sm:block px-2 sm:border-l sm:border-slate-700/80">
          <span className="text-[10px] font-bold uppercase text-slate-400">💵 Tổng Dòng Tiền Biểu Đồ</span>
          <p className="font-black text-emerald-400 mt-0.5">{formatCurrency(totalInPeriod)}</p>
        </div>
      </div>

      {/* Interactive SVG Chart */}
      <div className="relative w-full overflow-x-auto">
        {activePoint && (
          <div
            className="hidden sm:block absolute top-2 z-20 pointer-events-none bg-slate-950/95 border border-slate-600 rounded-xl px-3.5 py-2.5 text-[11px] shadow-2xl backdrop-blur-sm transition-all duration-150"
            style={{
              left: activePoint.cx > svgWidth * 0.65 ? 'auto' : `${(activePoint.cx / svgWidth) * 100}%`,
              right: activePoint.cx > svgWidth * 0.65 ? `${((svgWidth - activePoint.cx) / svgWidth) * 100}%` : 'auto',
              transform: activePoint.cx > svgWidth * 0.65 ? 'translateX(12px)' : 'translateX(12px)'
            }}
          >
            <p className="font-black text-white border-b border-slate-800 pb-1 mb-1">
              {chartMode === 'DAILY' ? 'Ngày' : 'Tháng'}: {activePoint.key} • {activePoint.count} đơn
            </p>
            <p className="text-emerald-400 font-bold">● Thực thu: {formatCurrency(activePoint.collected)}</p>
            <p className="text-amber-400 font-bold">● Chờ thu: {formatCurrency(activePoint.pending)}</p>
            <p className="text-sky-400 font-bold mt-0.5">● Tổng giá trị: {formatCurrency(activePoint.total)}</p>
          </div>
        )}

        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full min-w-[560px] h-72 select-none"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <defs>
            <linearGradient id="gradCollected" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.65" />
            </linearGradient>
            <linearGradient id="gradPending" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#d97706" stopOpacity="0.65" />
            </linearGradient>
            <linearGradient id="gradAreaSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Horizontal Gridlines & Y-Axis Labels */}
          {yTicks.map((tick) => (
            <g key={tick.ratio}>
              <line
                x1={padLeft}
                y1={tick.y}
                x2={svgWidth - padRight}
                y2={tick.y}
                stroke={tick.ratio === 0 ? '#475569' : '#334155'}
                strokeWidth={tick.ratio === 0 ? '1.5' : '1'}
                strokeDasharray={tick.ratio === 0 ? undefined : '4 4'}
              />
              <text
                x={padLeft - 10}
                y={tick.y + 4}
                textAnchor="end"
                fill="#94a3b8"
                fontSize="11"
                fontFamily="monospace"
                fontWeight="600"
              >
                {formatShortMoney(tick.value)}
              </text>
            </g>
          ))}

          {/* Trend Area Under Line */}
          {areaPath && <path d={areaPath} fill="url(#gradAreaSky)" />}

          {/* Spotlight + Grouped Bars */}
          {points.map((pt) => {
            const isHovered = hoveredIdx === pt.idx;
            const collectedY = padTop + plotH - pt.collectedH;
            const pendingY = padTop + plotH - pt.pendingH;
            const barLeftCollected = pt.cx - barW - gap / 2;
            const barLeftPending = pt.cx + gap / 2;

            return (
              <g
                key={pt.key}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(pt.idx)}
              >
                {/* Hover Column Band */}
                <rect
                  x={padLeft + slotW * pt.idx}
                  y={padTop}
                  width={slotW}
                  height={plotH}
                  fill={isHovered ? 'rgba(148, 163, 184, 0.1)' : 'transparent'}
                  rx="6"
                />

                {/* Collected Bar */}
                {pt.collected > 0 && (
                  <rect
                    x={barLeftCollected}
                    y={collectedY}
                    width={barW}
                    height={Math.max(pt.collectedH, 3)}
                    rx="4"
                    fill="url(#gradCollected)"
                    opacity={hoveredIdx === null || isHovered ? 1 : 0.55}
                  />
                )}

                {/* Pending Bar */}
                {pt.pending > 0 && (
                  <rect
                    x={barLeftPending}
                    y={pendingY}
                    width={barW}
                    height={Math.max(pt.pendingH, 3)}
                    rx="4"
                    fill="url(#gradPending)"
                    opacity={hoveredIdx === null || isHovered ? 1 : 0.55}
                  />
                )}

                {/* Total Label Above Column */}
                {pt.total > 0 && (
                  <text
                    x={pt.cx}
                    y={Math.max(14, pt.totalY - 10)}
                    textAnchor="middle"
                    fill={isHovered ? '#ffffff' : '#cbd5e1'}
                    fontSize="10"
                    fontWeight="700"
                  >
                    {formatShortMoney(pt.total)}
                  </text>
                )}

                {/* X-Axis Label */}
                <text
                  x={pt.cx}
                  y={svgHeight - 14}
                  textAnchor="middle"
                  fill={isHovered ? '#fbbf24' : '#94a3b8'}
                  fontSize="11"
                  fontFamily="monospace"
                  fontWeight={isHovered ? '800' : '600'}
                >
                  {formatAxisLabel(pt.key, chartMode)}
                </text>
              </g>
            );
          })}

          {/* Trend Line */}
          {points.length > 1 && (
            <path
              d={linePath}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Trend Line Dots */}
          {points.map((pt) => {
            const isHovered = hoveredIdx === pt.idx;
            return (
              <circle
                key={`dot-${pt.key}`}
                cx={pt.cx}
                cy={pt.totalY}
                r={isHovered ? 6 : pt.total > 0 ? 4 : 2.5}
                fill={isHovered ? '#ffffff' : '#38bdf8'}
                stroke="#0f172a"
                strokeWidth="2"
                className="pointer-events-none transition-all"
              />
            );
          })}
        </svg>

        {/* Mobile Tooltip Fallback */}
        {activePoint && (
          <div className="sm:hidden mt-2 bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs flex flex-wrap justify-between gap-2">
            <span className="font-bold text-white">{activePoint.key} ({activePoint.count} đơn)</span>
            <span className="text-emerald-400 font-bold">Thực thu: {formatCurrency(activePoint.collected)}</span>
            <span className="text-amber-400 font-bold">Chờ thu: {formatCurrency(activePoint.pending)}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export function RevenueDonutChart({
  completedRevenue = 0,
  activeDepositCollected = 0,
  totalPending = 0
}) {
  const [activeSlice, setActiveSlice] = useState(null);

  const slices = [
    {
      id: 'completed',
      label: 'Đơn đã hoàn thành',
      value: Number(completedRevenue || 0),
      color: '#10b981',
      dotClass: 'bg-emerald-500',
      textClass: 'text-emerald-400'
    },
    {
      id: 'deposit',
      label: 'Tiền đặt cọc xe đang giữ',
      value: Number(activeDepositCollected || 0),
      color: '#f59e0b',
      dotClass: 'bg-amber-500',
      textClass: 'text-amber-400'
    },
    {
      id: 'pending',
      label: 'Chờ thu / Đang xử lý',
      value: Number(totalPending || 0),
      color: '#38bdf8',
      dotClass: 'bg-sky-400',
      textClass: 'text-sky-400'
    }
  ];

  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const radius = 64;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;
  const segments = slices.map((slice) => {
    const pct = total > 0 ? slice.value / total : 0;
    const dashLength = pct * circumference;
    const offset = -cumulativeOffset;
    cumulativeOffset += dashLength;
    return {
      ...slice,
      pct: Math.round(pct * 100),
      dashLength,
      offset
    };
  });

  const focused = activeSlice ? segments.find((s) => s.id === activeSlice) : null;

  return (
    <div className="bg-slate-900/70 border border-slate-700/80 rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-5">
      <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke="#1e293b"
            strokeWidth="20"
          />
          {total > 0 && segments.map((seg) => (
            seg.dashLength > 0 && (
              <circle
                key={seg.id}
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={activeSlice === seg.id ? '24' : '20'}
                strokeDasharray={`${seg.dashLength} ${circumference}`}
                strokeDashoffset={seg.offset}
                className="cursor-pointer transition-all duration-200"
                onMouseEnter={() => setActiveSlice(seg.id)}
                onMouseLeave={() => setActiveSlice(null)}
              />
            )
          ))}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3 pointer-events-none">
          <span className="text-[10px] font-bold uppercase text-slate-400">
            {focused ? `${focused.pct}%` : 'Tổng dòng tiền'}
          </span>
          <span className={`text-xs font-black mt-0.5 ${focused ? focused.textClass : 'text-white'}`}>
            {formatShortMoney(focused ? focused.value : total)}
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2.5">
        <p className="text-[11px] font-black uppercase text-slate-300 tracking-wider">
          Tỷ Trọng Cơ Cấu Doanh Thu
        </p>
        {segments.map((seg) => (
          <div
            key={seg.id}
            onMouseEnter={() => setActiveSlice(seg.id)}
            onMouseLeave={() => setActiveSlice(null)}
            className={`flex items-center justify-between gap-2 p-2 rounded-xl border transition cursor-pointer ${
              activeSlice === seg.id
                ? 'bg-slate-800 border-slate-500'
                : 'bg-slate-800/40 border-slate-700/60'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${seg.dotClass}`} />
              <span className="text-xs font-semibold text-slate-200 truncate">{seg.label}</span>
            </div>
            <div className="text-right shrink-0">
              <span className={`text-xs font-black ${seg.textClass}`}>{seg.pct}%</span>
              <span className="text-[11px] text-slate-400 font-mono ml-2">
                {formatShortMoney(seg.value)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
