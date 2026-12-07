'use client'

import React, { useState } from 'react'
import { formatINR } from '@/data/fragrances'

export interface TrendPoint {
  key: string
  label: string
  fullLabel: string
  grossRevenue: number
  netRevenue: number
  refunded: number
  prepaidRevenue: number
  codRevenue: number
  ordersCount: number
  aov: number
}

interface RevenueTrendChartProps {
  data: TrendPoint[]
  chartType: 'bar' | 'area'
  metricMode: 'revenue' | 'payment' | 'orders'
}

function formatCompactINR(val: number): string {
  if (val === 0) return '₹0'
  if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`
  if (val >= 1000) return `₹${(val / 1000).toFixed(val >= 10000 ? 0 : 1)}k`
  return `₹${Math.round(val)}`
}

function getNiceCeiling(rawMax: number, isCurrency: boolean): number {
  if (rawMax <= 0) return isCurrency ? 10000 : 4
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawMax)))
  const norm = rawMax / magnitude
  let niceNorm = 1
  if (norm <= 1) niceNorm = 1
  else if (norm <= 1.5) niceNorm = 1.5
  else if (norm <= 2) niceNorm = 2
  else if (norm <= 3) niceNorm = 3
  else if (norm <= 5) niceNorm = 5
  else if (norm <= 8) niceNorm = 8
  else niceNorm = 10
  return Math.max(isCurrency ? 1000 : 4, Math.ceil(niceNorm * magnitude))
}

export function RevenueTrendChart({
  data,
  chartType,
  metricMode,
}: RevenueTrendChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  const [pinnedIdx, setPinnedIdx] = useState<number | null>(null)

  const activeIdx =
    hoveredIdx !== null
      ? Math.min(hoveredIdx, Math.max(0, data.length - 1))
      : pinnedIdx !== null
        ? Math.min(pinnedIdx, Math.max(0, data.length - 1))
        : null

  const activePoint = activeIdx !== null ? data[activeIdx] : null

  const isCurrency = metricMode !== 'orders'
  const rawMax = data.reduce((max, pt) => {
    const val =
      metricMode === 'orders'
        ? pt.ordersCount
        : metricMode === 'payment'
          ? pt.prepaidRevenue + pt.codRevenue
          : Math.max(pt.grossRevenue, pt.netRevenue)
    return Math.max(max, val)
  }, 0)

  const hasAnyValues = rawMax > 0
  const maxVal = getNiceCeiling(rawMax, isCurrency)

  // Chart SVG coordinate space
  const svgW = 900
  const svgH = 300
  const padL = 62
  const padR = 22
  const padT = 22
  const padB = 42
  const plotW = svgW - padL - padR
  const plotH = svgH - padT - padB

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
    ratio: t,
    value: Math.round(maxVal * t),
    y: padT + plotH - t * plotH,
  }))

  const count = Math.max(1, data.length)
  const colW = plotW / count
  const barWidth = Math.min(42, Math.max(6, colW * 0.58))
  const xLabelStep = count > 18 ? Math.ceil(count / 10) : count > 10 ? 2 : 1

  const getY = (val: number) => {
    const clamped = Math.max(0, Math.min(maxVal, val))
    return padT + plotH - (clamped / maxVal) * plotH
  }

  // Smooth SVG path builder for Area / Line mode
  const buildPath = (values: number[]) => {
    if (values.length === 0) return ''
    return values
      .map((val, i) => {
        const x = padL + i * colW + colW / 2
        const y = getY(val)
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`
      })
      .join(' ')
  }

  const primarySeries = data.map((pt) =>
    metricMode === 'orders'
      ? pt.ordersCount
      : metricMode === 'payment'
        ? pt.prepaidRevenue
        : pt.netRevenue
  )
  const secondarySeries = data.map((pt) =>
    metricMode === 'orders'
      ? 0
      : metricMode === 'payment'
        ? pt.codRevenue
        : pt.grossRevenue
  )

  const primaryPath = buildPath(primarySeries)
  const secondaryPath = buildPath(secondarySeries)

  const firstX = padL + colW / 2
  const lastX = padL + (data.length - 1) * colW + colW / 2
  const baseLineY = padT + plotH
  const areaFillPath =
    data.length > 0
      ? `${primaryPath} L ${lastX.toFixed(1)} ${baseLineY.toFixed(1)} L ${firstX.toFixed(1)} ${baseLineY.toFixed(1)} Z`
      : ''

  if (data.length === 0) {
    return (
      <div className="h-64 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 flex flex-col items-center justify-center text-center p-6">
        <p className="text-sm font-bold text-slate-700">No data points for selected timeframe</p>
        <p className="text-xs text-slate-500 mt-1">
          Try selecting a wider date range or create/sync orders from the storefront or database.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {/* Live Crosshair Inspection Readout Bar (Zero clipping on mobile/desktop) */}
      <div className="min-h-[46px] rounded-xl bg-slate-900 text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs shadow-xs">
        {activePoint ? (
          <>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#C8AD77]" />
              <span className="font-bold text-[#F0E2C8]">{activePoint.fullLabel}</span>
              {pinnedIdx !== null && (
                <button
                  type="button"
                  onClick={() => setPinnedIdx(null)}
                  className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-slate-300 cursor-pointer"
                >
                  Unpin
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-4 text-[11px]">
              <span>
                Gross: <strong className="text-white">{formatINR(activePoint.grossRevenue)}</strong>
              </span>
              <span>
                Net: <strong className="text-emerald-300">{formatINR(activePoint.netRevenue)}</strong>
              </span>
              {activePoint.refunded > 0 && (
                <span>
                  Refund/RTO: <strong className="text-rose-300">-{formatINR(activePoint.refunded)}</strong>
                </span>
              )}
              <span>
                Prepaid: <strong className="text-sky-300">{formatINR(activePoint.prepaidRevenue)}</strong>
              </span>
              <span>
                COD: <strong className="text-[#DFC48F]">{formatINR(activePoint.codRevenue)}</strong>
              </span>
              <span>
                Orders: <strong className="text-white">{activePoint.ordersCount}</strong>
              </span>
              {activePoint.ordersCount > 0 && (
                <span>
                  AOV: <strong className="text-amber-200">{formatINR(activePoint.aov)}</strong>
                </span>
              )}
            </div>
          </>
        ) : (
          <div className="w-full flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
            <span>
              {hasAnyValues
                ? 'Hover or click any point on the chart below to inspect exact gross/net revenue, Prepaid vs COD split, and AOV.'
                : 'Showing zero-activity baseline for this range — switch timeframe to All Time or place a storefront order to populate bars.'}
            </span>
            <span className="font-mono text-[10px] text-[#C8AD77]">
              {data.length} {data.length === 1 ? 'interval' : 'intervals'} · IST (UTC+05:30)
            </span>
          </div>
        )}
      </div>

      {/* Responsive Interactive SVG Canvas */}
      <div className="w-full overflow-x-auto pb-1">
        <div className="min-w-[600px]">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full h-auto select-none overflow-visible"
            role="img"
            aria-label="Interactive sales analytics chart"
          >
            <defs>
              <linearGradient id="tsmAreaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0E3231" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#0E3231" stopOpacity="0.02" />
              </linearGradient>
              <linearGradient id="tsmBarNet" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1B5E5B" />
                <stop offset="100%" stopColor="#0E3231" />
              </linearGradient>
            </defs>

            {/* Horizontal Dashed Y-Axis Gridlines & Labels */}
            {yTicks.map((tick, idx) => (
              <g key={idx}>
                <line
                  x1={padL}
                  y1={tick.y}
                  x2={svgW - padR}
                  y2={tick.y}
                  stroke={idx === 0 ? '#cbd5e1' : '#e2e8f0'}
                  strokeWidth={idx === 0 ? 1.5 : 1}
                  strokeDasharray={idx === 0 ? undefined : '4 4'}
                />
                <text
                  x={padL - 10}
                  y={tick.y + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[11px] font-semibold"
                >
                  {isCurrency ? formatCompactINR(tick.value) : tick.value}
                </text>
              </g>
            ))}

            {/* Active Crosshair Vertical Band */}
            {activeIdx !== null && (
              <rect
                x={padL + activeIdx * colW}
                y={padT}
                width={colW}
                height={plotH}
                fill="#C8AD77"
                fillOpacity="0.12"
                rx="4"
              />
            )}

            {/* ── BAR CHART MODE ── */}
            {chartType === 'bar' &&
              data.map((pt, i) => {
                const centerX = padL + i * colW + colW / 2
                const isActive = activeIdx === i

                if (metricMode === 'payment') {
                  const prepaidH =
                    pt.prepaidRevenue > 0
                      ? Math.max(3, (pt.prepaidRevenue / maxVal) * plotH)
                      : 0
                  const codH =
                    pt.codRevenue > 0
                      ? Math.max(3, (pt.codRevenue / maxVal) * plotH)
                      : 0
                  const prepaidY = baseLineY - prepaidH
                  const codY = prepaidY - codH

                  return (
                    <g key={pt.key} opacity={activeIdx === null || isActive ? 1 : 0.65}>
                      {prepaidH > 0 && (
                        <rect
                          x={centerX - barWidth / 2}
                          y={prepaidY}
                          width={barWidth}
                          height={prepaidH}
                          fill="url(#tsmBarNet)"
                          rx={codH === 0 ? 5 : 2}
                        />
                      )}
                      {codH > 0 && (
                        <rect
                          x={centerX - barWidth / 2}
                          y={codY}
                          width={barWidth}
                          height={codH}
                          fill="#C8AD77"
                          rx={5}
                        />
                      )}
                    </g>
                  )
                }

                if (metricMode === 'orders') {
                  const h =
                    pt.ordersCount > 0
                      ? Math.max(4, (pt.ordersCount / maxVal) * plotH)
                      : 0
                  const y = baseLineY - h
                  return (
                    <g key={pt.key} opacity={activeIdx === null || isActive ? 1 : 0.65}>
                      {h > 0 && (
                        <rect
                          x={centerX - barWidth / 2}
                          y={y}
                          width={barWidth}
                          height={h}
                          fill="#1B5E5B"
                          rx={5}
                        />
                      )}
                      {pt.ordersCount > 0 && count <= 16 && (
                        <text
                          x={centerX}
                          y={y - 6}
                          textAnchor="middle"
                          className="fill-slate-700 text-[10px] font-bold"
                        >
                          {pt.ordersCount}
                        </text>
                      )}
                    </g>
                  )
                }

                // Gross vs Net Revenue Bar Mode
                const grossH =
                  pt.grossRevenue > 0
                    ? Math.max(3, (pt.grossRevenue / maxVal) * plotH)
                    : 0
                const netH =
                  pt.netRevenue > 0
                    ? Math.max(3, (pt.netRevenue / maxVal) * plotH)
                    : 0
                const grossY = baseLineY - grossH
                const netY = baseLineY - netH
                const showGrossBack = pt.refunded > 0

                return (
                  <g key={pt.key} opacity={activeIdx === null || isActive ? 1 : 0.65}>
                    {showGrossBack && grossH > 0 && (
                      <rect
                        x={centerX - barWidth / 2}
                        y={grossY}
                        width={barWidth}
                        height={grossH}
                        fill="#FCA5A5"
                        fillOpacity="0.65"
                        rx={5}
                      />
                    )}
                    {netH > 0 && (
                      <rect
                        x={centerX - barWidth / 2}
                        y={netY}
                        width={barWidth}
                        height={netH}
                        fill="url(#tsmBarNet)"
                        rx={5}
                      />
                    )}
                    {isActive && netH > 0 && (
                      <line
                        x1={centerX - barWidth / 2}
                        y1={netY}
                        x2={centerX + barWidth / 2}
                        y2={netY}
                        stroke="#C8AD77"
                        strokeWidth={3}
                      />
                    )}
                  </g>
                )
              })}

            {/* ── AREA / LINE CHART MODE ── */}
            {chartType === 'area' && (
              <g>
                {areaFillPath && <path d={areaFillPath} fill="url(#tsmAreaFill)" />}
                {metricMode === 'revenue' && secondaryPath && (
                  <path
                    d={secondaryPath}
                    fill="none"
                    stroke="#C8AD77"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                  />
                )}
                {metricMode === 'payment' && secondaryPath && (
                  <path
                    d={secondaryPath}
                    fill="none"
                    stroke="#C8AD77"
                    strokeWidth={2.5}
                  />
                )}
                {primaryPath && (
                  <path
                    d={primaryPath}
                    fill="none"
                    stroke="#0E3231"
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
                {data.map((pt, i) => {
                  const cx = padL + i * colW + colW / 2
                  const cy = getY(primarySeries[i])
                  const isActive = activeIdx === i
                  return (
                    <g key={pt.key}>
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isActive ? 6 : count <= 20 ? 3.5 : 2}
                        fill={isActive ? '#C8AD77' : '#0E3231'}
                        stroke="#ffffff"
                        strokeWidth={isActive ? 2.5 : 1.5}
                      />
                    </g>
                  )
                })}
              </g>
            )}

            {/* X-Axis Labels (Smart Auto-Decimation) */}
            {data.map((pt, i) => {
              if (i % xLabelStep !== 0 && i !== data.length - 1) return null
              const x = padL + i * colW + colW / 2
              return (
                <text
                  key={`x-${pt.key}`}
                  x={x}
                  y={svgH - 14}
                  textAnchor="middle"
                  className={`text-[10px] font-bold ${
                    activeIdx === i ? 'fill-[#0E3231]' : 'fill-slate-500'
                  }`}
                >
                  {pt.label}
                </text>
              )
            })}

            {/* Full-Column Invisible Hit Targets for Smooth Hover + Tap */}
            {data.map((pt, i) => (
              <rect
                key={`hit-${pt.key}`}
                x={padL + i * colW}
                y={padT}
                width={colW}
                height={plotH + padB}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => setPinnedIdx((prev) => (prev === i ? null : i))}
              />
            ))}
          </svg>
        </div>
      </div>

      {/* Color Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 pt-1">
        <div className="flex flex-wrap items-center gap-4">
          {metricMode === 'revenue' && (
            <>
              <span className="flex items-center gap-1.5 font-semibold">
                <span className="w-3 h-3 rounded-xs bg-[#0E3231]" /> Net Revenue
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-rose-300 border border-rose-400" />
                {chartType === 'area' ? 'Dashed Gold = Gross Revenue' : 'Refund / RTO Deductions'}
              </span>
            </>
          )}
          {metricMode === 'payment' && (
            <>
              <span className="flex items-center gap-1.5 font-semibold">
                <span className="w-3 h-3 rounded-xs bg-[#0E3231]" /> Prepaid (UPI / Card / NetBanking)
              </span>
              <span className="flex items-center gap-1.5 font-semibold">
                <span className="w-3 h-3 rounded-xs bg-[#C8AD77]" /> Cash on Delivery
              </span>
            </>
          )}
          {metricMode === 'orders' && (
            <span className="flex items-center gap-1.5 font-semibold">
              <span className="w-3 h-3 rounded-xs bg-[#1B5E5B]" /> Total Orders Count
            </span>
          )}
        </div>
        <span className="text-[10px] text-slate-400">
          Tip: Click any bar or point to pin its summary
        </span>
      </div>
    </div>
  )
}

export interface DonutSlice {
  id: string
  label: string
  value: number
  count: number
  color: string
  displayValue?: string
}

export function DonutBreakdownChart({
  slices,
  centerTitle,
  centerValue,
}: {
  slices: DonutSlice[]
  centerTitle: string
  centerValue: string
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const total = slices.reduce((sum, s) => sum + s.value, 0)
  const activeSlice = slices.find((s) => s.id === hoveredId) || null

  const r = 54
  const circumference = 2 * Math.PI * r

  let cumulativeOffset = 0

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5">
      <div className="relative w-36 h-36 shrink-0">
        <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
          <circle
            cx="70"
            cy="70"
            r={r}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth="18"
          />
          {total > 0 &&
            slices
              .filter((s) => s.value > 0)
              .map((slice) => {
                const segLen = (slice.value / total) * circumference
                const dashArray = `${segLen} ${circumference - segLen}`
                const dashOffset = -cumulativeOffset
                cumulativeOffset += segLen
                const isActive = hoveredId === slice.id

                return (
                  <circle
                    key={slice.id}
                    cx="70"
                    cy="70"
                    r={r}
                    fill="none"
                    stroke={slice.color}
                    strokeWidth={isActive ? 22 : 18}
                    strokeDasharray={dashArray}
                    strokeDashoffset={dashOffset}
                    className="transition-all duration-200 cursor-pointer"
                    onMouseEnter={() => setHoveredId(slice.id)}
                    onMouseLeave={() => setHoveredId(null)}
                  />
                )
              })}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-3">
          <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400 truncate max-w-[90px]">
            {activeSlice ? activeSlice.label : centerTitle}
          </span>
          <span className="text-sm font-black text-slate-900 mt-0.5">
            {activeSlice
              ? activeSlice.displayValue || `${activeSlice.count}`
              : centerValue}
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2 text-xs">
        {slices.map((slice) => {
          const pct = total > 0 ? Math.round((slice.value / total) * 100) : 0
          return (
            <div
              key={slice.id}
              onMouseEnter={() => setHoveredId(slice.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                hoveredId === slice.id ? 'bg-slate-100' : 'hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: slice.color }}
                />
                <span className="font-semibold text-slate-700 truncate">
                  {slice.label}
                </span>
              </div>
              <div className="text-right shrink-0">
                <span className="font-bold text-slate-900">
                  {slice.displayValue || `${slice.count}`}
                </span>
                <span className="text-[10px] text-slate-400 ml-1.5">
                  ({pct}%)
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export interface MonthlyCountPoint {
  key: string
  label: string
  count: number
  cumulative: number
}

export function SimpleMonthlyBarChart({
  data,
  unitLabel = 'signups',
}: {
  data: MonthlyCountPoint[]
  unitLabel?: string
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  const maxCount = Math.max(...data.map((d) => d.count), 4)

  if (data.length === 0) {
    return (
      <div className="h-36 rounded-xl border border-dashed border-slate-200 bg-slate-50 flex items-center justify-center text-xs text-slate-500">
        No customer acquisition dates recorded in the database yet.
      </div>
    )
  }

  const svgW = 760
  const svgH = 180
  const padL = 40
  const padR = 16
  const padT = 18
  const padB = 32
  const plotW = svgW - padL - padR
  const plotH = svgH - padT - padB
  const colW = plotW / Math.max(1, data.length)
  const barW = Math.min(44, Math.max(10, colW * 0.56))
  const ticks = [0, Math.round(maxCount / 2), maxCount]

  return (
    <div className="space-y-2">
      {hoveredIdx !== null && data[hoveredIdx] && (
        <div className="text-[11px] bg-slate-900 text-white px-3 py-1.5 rounded-lg inline-flex items-center gap-3">
          <span className="font-bold text-[#F0E2C8]">{data[hoveredIdx].label}</span>
          <span>
            New: <strong className="text-emerald-300">+{data[hoveredIdx].count} {unitLabel}</strong>
          </span>
          <span>
            Cumulative: <strong className="text-white">{data[hoveredIdx].cumulative}</strong>
          </span>
        </div>
      )}
      <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto select-none">
        {ticks.map((t, idx) => {
          const y = padT + plotH - (t / maxCount) * plotH
          return (
            <g key={idx}>
              <line
                x1={padL}
                y1={y}
                x2={svgW - padR}
                y2={y}
                stroke={idx === 0 ? '#cbd5e1' : '#e2e8f0'}
                strokeDasharray={idx === 0 ? undefined : '4 4'}
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-400 text-[10px] font-semibold"
              >
                {t}
              </text>
            </g>
          )
        })}

        {data.map((pt, i) => {
          const cx = padL + i * colW + colW / 2
          const h = pt.count > 0 ? Math.max(4, (pt.count / maxCount) * plotH) : 0
          const y = padT + plotH - h
          const isActive = hoveredIdx === i
          return (
            <g
              key={pt.key}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <rect
                x={padL + i * colW}
                y={padT}
                width={colW}
                height={plotH + padB}
                fill="transparent"
              />
              {h > 0 && (
                <rect
                  x={cx - barW / 2}
                  y={y}
                  width={barW}
                  height={h}
                  rx={5}
                  fill={isActive ? '#C8AD77' : '#0E3231'}
                />
              )}
              {pt.count > 0 && (
                <text
                  x={cx}
                  y={y - 5}
                  textAnchor="middle"
                  className="fill-slate-700 text-[10px] font-bold"
                >
                  +{pt.count}
                </text>
              )}
              <text
                x={cx}
                y={svgH - 10}
                textAnchor="middle"
                className="fill-slate-500 text-[10px] font-bold"
              >
                {pt.label}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
