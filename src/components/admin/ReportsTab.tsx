'use client'

import React, { useState, useMemo } from 'react'
import {
  MapPin,
  AlertTriangle,
  Download,
  Award,
  BarChart3,
  LineChart as LineChartIcon,
  PackageX,
  RefreshCw,
  Calendar,
  PieChart,
  Database,
  CheckCircle2,
  ShoppingBag,
  Calculator,
} from 'lucide-react'
import {
  Order,
  TableSyncStatus,
  WholesaleExpense,
  isOrderExcludedFromRevenue,
  getOrderGrossEligibleAmount,
  getOrderNetRealizedRevenue,
  computeOrdersCogsAndProfit,
} from '@/lib/services/storeService'
import { Product, formatINR } from '@/data/fragrances'
import {
  RevenueTrendChart,
  DonutBreakdownChart,
  TrendPoint,
  DonutSlice,
} from '@/components/admin/AnalyticsCharts'

interface ReportsTabProps {
  orders: Order[]
  products: Product[]
  expenses?: WholesaleExpense[]
  dbStatus?: TableSyncStatus[]
  onRefreshData?: () => Promise<void>
  isRefreshing?: boolean
}

type DatePreset = '7d' | '14d' | '30d' | '90d' | 'all' | 'custom'
type Granularity = 'daily' | 'weekly' | 'monthly'
type ChartType = 'bar' | 'area'
type MetricMode = 'revenue' | 'payment' | 'orders'

// Format a Date object cleanly as YYYY-MM-DD in IST (Asia/Kolkata)
function toIstDateKey(dateObj: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(dateObj)
}

function getTodayIstKey(): string {
  return toIstDateKey(new Date())
}

function shiftIstDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays))
  return dt.toISOString().slice(0, 10)
}

function formatShortDayLabel(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  return dt.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    timeZone: 'UTC',
  })
}

function formatFullDayLabel(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  return dt.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

function getMondayKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  const day = dt.getUTCDay()
  const diffToMon = day === 0 ? -6 : 1 - day
  dt.setUTCDate(dt.getUTCDate() + diffToMon)
  return dt.toISOString().slice(0, 10)
}

// Parse order.createdAt (ISO) or human order.date ("31 Aug 2026, 18:45") to IST Date Key (YYYY-MM-DD)
function parseOrderIstDateKey(order: Order): string | null {
  if (order.createdAt) {
    const parsedIso = new Date(order.createdAt)
    if (!Number.isNaN(parsedIso.getTime())) {
      return toIstDateKey(parsedIso)
    }
  }
  if (order.date) {
    // Handle strings like "31 Aug 2026, 18:45" or "04 Dec 2026"
    const normalized = order.date.replace(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4}).*/, '$2 $1, $3')
    const direct = new Date(order.date)
    if (!Number.isNaN(direct.getTime())) {
      return toIstDateKey(direct)
    }
    const fallback = new Date(normalized)
    if (!Number.isNaN(fallback.getTime())) {
      return toIstDateKey(fallback)
    }
  }
  return null
}

function isPrepaidOrder(order: Order): boolean {
  const m = (order.payment?.method || order.paymentMethod || '').toLowerCase()
  return !(m.includes('cod') || m.includes('cash on delivery'))
}

export default function ReportsTab({
  orders,
  products,
  expenses = [],
  dbStatus = [],
  onRefreshData,
  isRefreshing = false,
}: ReportsTabProps) {
  const todayIst = useMemo(() => getTodayIstKey(), [])
  const [datePreset, setDatePreset] = useState<DatePreset>('30d')
  const [customStart, setCustomStart] = useState<string>(() => shiftIstDateKey(getTodayIstKey(), -29))
  const [customEnd, setCustomEnd] = useState<string>(() => getTodayIstKey())
  const [granularity, setGranularity] = useState<Granularity>('daily')
  const [chartType, setChartType] = useState<ChartType>('bar')
  const [metricMode, setMetricMode] = useState<MetricMode>('revenue')
  const [performerView, setPerformerView] = useState<'brands' | 'skus'>('brands')

  // Normalize all DB orders with parsed IST YYYY-MM-DD keys
  const indexedOrders = useMemo(() => {
    return orders.map((order) => ({
      order,
      istKey: parseOrderIstDateKey(order) || todayIst,
    }))
  }, [orders, todayIst])

  // Active Date Window [startKey, endKey]
  const { rangeStartKey, rangeEndKey } = useMemo(() => {
    if (datePreset === '7d') {
      return { rangeStartKey: shiftIstDateKey(todayIst, -6), rangeEndKey: todayIst }
    }
    if (datePreset === '14d') {
      return { rangeStartKey: shiftIstDateKey(todayIst, -13), rangeEndKey: todayIst }
    }
    if (datePreset === '30d') {
      return { rangeStartKey: shiftIstDateKey(todayIst, -29), rangeEndKey: todayIst }
    }
    if (datePreset === '90d') {
      return { rangeStartKey: shiftIstDateKey(todayIst, -89), rangeEndKey: todayIst }
    }
    if (datePreset === 'custom') {
      const s = customStart || shiftIstDateKey(todayIst, -29)
      const e = customEnd || todayIst
      return s <= e
        ? { rangeStartKey: s, rangeEndKey: e }
        : { rangeStartKey: e, rangeEndKey: s }
    }
    // 'all' preset: start from earliest DB order date (or last 14 days if DB empty)
    const keys = indexedOrders.map((x) => x.istKey).sort()
    const earliest = keys[0]
    if (!earliest) {
      return { rangeStartKey: shiftIstDateKey(todayIst, -13), rangeEndKey: todayIst }
    }
    const maxKey = keys[keys.length - 1]
    return {
      rangeStartKey: earliest,
      rangeEndKey: maxKey > todayIst ? maxKey : todayIst,
    }
  }, [datePreset, customStart, customEnd, todayIst, indexedOrders])

  // Orders inside active IST timeframe
  const filteredEntries = useMemo(() => {
    return indexedOrders.filter(
      ({ istKey }) => istKey >= rangeStartKey && istKey <= rangeEndKey
    )
  }, [indexedOrders, rangeStartKey, rangeEndKey])

  const filteredOrders = useMemo(
    () => filteredEntries.map((e) => e.order),
    [filteredEntries]
  )

  // Real Financial Metrics (Strictly Excludes Cancelled, Returned, RTO & Fully Refunded Orders)
  const metrics = useMemo(() => {
    let grossSales = 0
    let netSales = 0
    let excludedValue = 0
    let excludedCount = 0
    let totalRefunded = 0
    let prepaidVolume = 0
    let prepaidCount = 0
    let codVolume = 0
    let codCount = 0
    let activeOrdersCount = 0

    filteredOrders.forEach((o) => {
      const excluded = isOrderExcludedFromRevenue(o)
      const refunded = Number(o.payment?.refundedAmount || 0)

      if (excluded) {
        excludedValue += o.totalAmount
        excludedCount += 1
        totalRefunded += refunded > 0 ? refunded : o.status === 'Cancelled' ? 0 : o.totalAmount
        return
      }

      const eligibleGross = getOrderGrossEligibleAmount(o)
      const eligibleNet = getOrderNetRealizedRevenue(o)
      grossSales += eligibleGross
      netSales += eligibleNet
      totalRefunded += refunded
      activeOrdersCount += 1

      if (isPrepaidOrder(o)) {
        prepaidVolume += eligibleNet
        prepaidCount += 1
      } else {
        codVolume += eligibleNet
        codCount += 1
      }
    })

    const rtoOrders = filteredOrders.filter(
      (o) => o.status === 'RTO' || o.fulfillment?.status === 'RTO' || o.status === 'Returned'
    )
    const rtoShippingLoss = rtoOrders.reduce(
      (sum, o) =>
        sum +
        (o.fulfillment?.forwardShippingCost || 0) +
        (o.fulfillment?.reverseShippingCost || 0),
      0
    )
    const aov = activeOrdersCount > 0 ? Math.round(netSales / activeOrdersCount) : 0
    const rtoRate =
      filteredOrders.length > 0
        ? ((rtoOrders.length / filteredOrders.length) * 100).toFixed(1)
        : '0.0'

    return {
      grossSales,
      excludedValue,
      excludedCount,
      totalRefunded,
      netSales,
      prepaidVolume,
      prepaidCount,
      codVolume,
      codCount,
      activeOrdersCount,
      rtoOrders,
      rtoShippingLoss,
      rtoRate,
      aov,
    }
  }, [filteredOrders])

  // Auto-Calculated COGS & Gross Profit for Active Window
  const cogsMetrics = useMemo(
    () => computeOrdersCogsAndProfit(filteredOrders, products),
    [filteredOrders, products]
  )

  const totalWholesaleSpend = useMemo(
    () => expenses.reduce((acc, e) => acc + Number(e.amountPaid || 0), 0),
    [expenses]
  )

  // Total Orders Snapshot (This Week · This Month · Overall All-Time)
  const periodOrderSummaries = useMemo(() => {
    const thisWeekStart = getMondayKey(todayIst)
    const thisMonthKey = todayIst.slice(0, 7)

    const summarize = (list: Order[]) => {
      const totalOrders = list.length
      const validOrders = list.filter((o) => !isOrderExcludedFromRevenue(o))
      const excludedCount = totalOrders - validOrders.length
      const netSales = validOrders.reduce((acc, o) => acc + getOrderNetRealizedRevenue(o), 0)
      return { totalOrders, validCount: validOrders.length, excludedCount, netSales }
    }

    const weekOrders = indexedOrders
      .filter(({ istKey }) => istKey >= thisWeekStart && istKey <= todayIst)
      .map((x) => x.order)
    const monthOrders = indexedOrders
      .filter(({ istKey }) => istKey.slice(0, 7) === thisMonthKey)
      .map((x) => x.order)

    return {
      week: summarize(weekOrders),
      month: summarize(monthOrders),
      overall: summarize(orders),
      thisWeekStart,
      thisMonthLabel: new Date(
        Date.UTC(Number(thisMonthKey.slice(0, 4)), Number(thisMonthKey.slice(5, 7)) - 1, 1)
      ).toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' }),
    }
  }, [indexedOrders, orders, todayIst])

  // Individual Monthly Sales & COGS Track (All Individual Months from DB Orders)
  const monthlyTrackRows = useMemo(() => {
    const monthBuckets = new Map<string, Order[]>()
    const currentMonthKey = todayIst.slice(0, 7)
    monthBuckets.set(currentMonthKey, [])

    indexedOrders.forEach(({ order, istKey }) => {
      const mKey = istKey.slice(0, 7)
      const list = monthBuckets.get(mKey) || []
      list.push(order)
      monthBuckets.set(mKey, list)
    })

    return Array.from(monthBuckets.entries())
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([monthKey, monthOrders]) => {
        const [y, m] = monthKey.split('-').map(Number)
        const monthLabel = new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-IN', {
          month: 'long',
          year: 'numeric',
          timeZone: 'UTC',
        })
        const cogs = computeOrdersCogsAndProfit(monthOrders, products)
        const grossRevenue = monthOrders.reduce(
          (acc, o) => acc + getOrderGrossEligibleAmount(o),
          0
        )
        const excludedOrders = monthOrders.length - cogs.validOrdersCount
        return {
          monthKey,
          monthLabel,
          totalOrders: monthOrders.length,
          validOrders: cogs.validOrdersCount,
          excludedOrders,
          unitsSold: cogs.unitsSold,
          grossRevenue,
          totalCogs: cogs.totalCogs,
          grossProfit: cogs.grossProfit,
          marginPct: cogs.grossMarginPct,
          netSales: cogs.netRevenue,
        }
      })
  }, [indexedOrders, products, todayIst])

  // Real Chart Series strictly aggregated from filteredEntries in IST
  const chartSeries = useMemo<TrendPoint[]>(() => {
    const map = new Map<string, TrendPoint>()

    // Pre-populate continuous calendar buckets so zero days show accurately
    if (granularity === 'daily') {
      let cursor = rangeStartKey
      let safety = 0
      while (cursor <= rangeEndKey && safety < 180) {
        map.set(cursor, {
          key: cursor,
          label: formatShortDayLabel(cursor),
          fullLabel: formatFullDayLabel(cursor),
          grossRevenue: 0,
          netRevenue: 0,
          refunded: 0,
          prepaidRevenue: 0,
          codRevenue: 0,
          ordersCount: 0,
          aov: 0,
        })
        cursor = shiftIstDateKey(cursor, 1)
        safety += 1
      }
    } else if (granularity === 'weekly') {
      let cursor = getMondayKey(rangeStartKey)
      const endMon = getMondayKey(rangeEndKey)
      let safety = 0
      while (cursor <= endMon && safety < 60) {
        map.set(cursor, {
          key: cursor,
          label: `Wk ${formatShortDayLabel(cursor)}`,
          fullLabel: `Week of ${formatFullDayLabel(cursor)}`,
          grossRevenue: 0,
          netRevenue: 0,
          refunded: 0,
          prepaidRevenue: 0,
          codRevenue: 0,
          ordersCount: 0,
          aov: 0,
        })
        cursor = shiftIstDateKey(cursor, 7)
        safety += 1
      }
    } else {
      // Monthly continuous buckets
      let y = Number(rangeStartKey.slice(0, 4))
      let m = Number(rangeStartKey.slice(5, 7))
      const endMonthKey = rangeEndKey.slice(0, 7)
      let safety = 0
      while (`${y}-${String(m).padStart(2, '0')}` <= endMonthKey && safety < 36) {
        const key = `${y}-${String(m).padStart(2, '0')}`
        const dt = new Date(Date.UTC(y, m - 1, 1))
        map.set(key, {
          key,
          label: dt.toLocaleDateString('en-IN', { month: 'short', year: '2-digit', timeZone: 'UTC' }),
          fullLabel: dt.toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' }),
          grossRevenue: 0,
          netRevenue: 0,
          refunded: 0,
          prepaidRevenue: 0,
          codRevenue: 0,
          ordersCount: 0,
          aov: 0,
        })
        m += 1
        if (m > 12) {
          m = 1
          y += 1
        }
        safety += 1
      }
    }

    // Populate actual DB orders into buckets
    filteredEntries.forEach(({ order, istKey }) => {
      const bucketKey =
        granularity === 'daily'
          ? istKey
          : granularity === 'weekly'
            ? getMondayKey(istKey)
            : istKey.slice(0, 7)

      let pt = map.get(bucketKey)
      if (!pt) {
        pt = {
          key: bucketKey,
          label: bucketKey,
          fullLabel: bucketKey,
          grossRevenue: 0,
          netRevenue: 0,
          refunded: 0,
          prepaidRevenue: 0,
          codRevenue: 0,
          ordersCount: 0,
          aov: 0,
        }
        map.set(bucketKey, pt)
      }

      const excluded = isOrderExcludedFromRevenue(order)
      const gross = getOrderGrossEligibleAmount(order)
      const net = getOrderNetRealizedRevenue(order)
      const refunded = excluded
        ? order.totalAmount
        : Number(order.payment?.refundedAmount || 0)

      pt.grossRevenue += gross
      pt.refunded += refunded
      pt.netRevenue += net

      if (!excluded) {
        pt.ordersCount += 1
        if (isPrepaidOrder(order)) {
          pt.prepaidRevenue += net
        } else {
          pt.codRevenue += net
        }
      }
    })

    return Array.from(map.values())
      .sort((a, b) => a.key.localeCompare(b.key))
      .map((pt) => ({
        ...pt,
        aov: pt.ordersCount > 0 ? Math.round(pt.netRevenue / pt.ordersCount) : 0,
      }))
  }, [filteredEntries, granularity, rangeStartKey, rangeEndKey])

  // Payment Mix Donut Slices
  const paymentSlices = useMemo<DonutSlice[]>(() => {
    return [
      {
        id: 'prepaid',
        label: 'Prepaid (UPI / Cards / Net)',
        value: metrics.prepaidVolume,
        count: metrics.prepaidCount,
        color: '#0E3231',
        displayValue: formatINR(metrics.prepaidVolume),
      },
      {
        id: 'cod',
        label: 'Cash on Delivery',
        value: metrics.codVolume,
        count: metrics.codCount,
        color: '#C8AD77',
        displayValue: formatINR(metrics.codVolume),
      },
    ]
  }, [metrics])

  // Fulfillment Status Donut Slices
  const statusSlices = useMemo<DonutSlice[]>(() => {
    const delivered = filteredOrders.filter((o) => o.status === 'Delivered').length
    const dispatched = filteredOrders.filter((o) => o.status === 'Dispatched').length
    const processing = filteredOrders.filter((o) => o.status === 'Processing').length
    const rtoRet = filteredOrders.filter((o) => o.status === 'RTO' || o.status === 'Returned').length
    const cancelled = filteredOrders.filter((o) => o.status === 'Cancelled').length

    return [
      { id: 'delivered', label: 'Delivered', value: delivered, count: delivered, color: '#059669' },
      { id: 'dispatched', label: 'Dispatched', value: dispatched, count: dispatched, color: '#2563EB' },
      { id: 'processing', label: 'Processing', value: processing, count: processing, color: '#D97706' },
      { id: 'rto', label: 'RTO / Returned', value: rtoRet, count: rtoRet, color: '#E11D48' },
      { id: 'cancelled', label: 'Cancelled', value: cancelled, count: cancelled, color: '#64748B' },
    ]
  }, [filteredOrders])

  // Top Performers (Brands & SKUs computed purely from DB orders + products)
  const topPerformers = useMemo(() => {
    const skuMap: Record<
      string,
      { sku: string; name: string; brand: string; units: number; revenue: number; estCost: number }
    > = {}
    const brandMap: Record<
      string,
      { brand: string; units: number; revenue: number; skusCount: number }
    > = {}

    filteredOrders.forEach((order) => {
      if (isOrderExcludedFromRevenue(order)) return
      const items =
        order.detailedItems && order.detailedItems.length > 0
          ? order.detailedItems
          : order.items.map((it) => ({
              sku: 'SKU-' + it.productName.slice(0, 6).toUpperCase().replace(/[^A-Z0-9]/g, ''),
              productName: it.productName,
              quantity: it.quantity,
              totalPrice: it.price * it.quantity,
            }))

      items.forEach((it) => {
        const matchedProd = products.find(
          (p) =>
            p.name.toLowerCase() === it.productName.toLowerCase() ||
            it.productName.toLowerCase().includes(p.name.toLowerCase()) ||
            p.variants?.some((v) => v.sku === it.sku)
        )
        const brand = matchedProd?.house || 'Direct Vault'
        const matchedVariant = matchedProd?.variants?.find((v) => v.sku === it.sku) || matchedProd?.variants?.[0]
        const unitCost = matchedVariant?.landed_cost || 0

        if (!skuMap[it.sku]) {
          skuMap[it.sku] = {
            sku: it.sku,
            name: it.productName,
            brand,
            units: 0,
            revenue: 0,
            estCost: 0,
          }
        }
        skuMap[it.sku].units += it.quantity
        skuMap[it.sku].revenue += it.totalPrice
        skuMap[it.sku].estCost += unitCost * it.quantity

        if (!brandMap[brand]) {
          brandMap[brand] = { brand, units: 0, revenue: 0, skusCount: 0 }
        }
        brandMap[brand].units += it.quantity
        brandMap[brand].revenue += it.totalPrice
      })
    })

    Object.values(skuMap).forEach((s) => {
      if (brandMap[s.brand]) brandMap[s.brand].skusCount += 1
    })

    return {
      brands: Object.values(brandMap).sort((a, b) => b.revenue - a.revenue),
      skus: Object.values(skuMap).sort((a, b) => b.revenue - a.revenue),
    }
  }, [filteredOrders, products])

  // Geographic Breakdown by City & State
  const geoBreakdown = useMemo(() => {
    const map: Record<
      string,
      { state: string; city: string; orders: number; revenue: number; courierType: string }
    > = {}
    filteredOrders.forEach((o) => {
      if (isOrderExcludedFromRevenue(o)) return
      const city = o.shippingAddress?.city || o.city.split(',')[0]?.trim() || 'Unknown City'
      const state = o.shippingAddress?.state || o.city.split(',')[1]?.trim() || 'India'
      const pc = o.shippingAddress?.postcode || ''
      const key = `${state}__${city}`
      if (!map[key]) {
        const isLocal = pc.startsWith('400') || city.toLowerCase().includes('mumbai') || city.toLowerCase().includes('thane')
        map[key] = {
          state,
          city,
          orders: 0,
          revenue: 0,
          courierType: isLocal ? 'Porter Local Hub' : 'Bluedart / Shiprocket Air',
        }
      }
      map[key].orders += 1
      map[key].revenue += o.totalAmount
    })
    return Object.values(map).sort((a, b) => b.revenue - a.revenue)
  }, [filteredOrders])

  const localOrders = filteredOrders.filter((o) => {
    const pc = o.shippingAddress?.postcode || ''
    const c = (o.city || '').toLowerCase()
    return pc.startsWith('400') || c.includes('mumbai') || c.includes('thane')
  })
  const nonLocalOrders = filteredOrders.filter((o) => !localOrders.includes(o))

  // Genuine Low-Stock & Out-of-Stock Queue computed strictly from DB products
  const lowStockQueue = useMemo(() => {
    const list: { name: string; size: string; sku: string; stock: number; threshold: number }[] = []
    products.forEach((p) => {
      if (p.variants && p.variants.length > 0) {
        p.variants.forEach((v) => {
          const thr = v.low_stock_threshold || 5
          if (v.stock_available < thr) {
            list.push({
              name: p.name,
              size: `${v.volume_ml}ML`,
              sku: v.sku,
              stock: v.stock_available,
              threshold: thr,
            })
          }
        })
      } else if (!p.inStock) {
        list.push({
          name: p.name,
          size: p.size,
          sku: p.id.toUpperCase(),
          stock: 0,
          threshold: 1,
        })
      }
    })
    return list.sort((a, b) => a.stock - b.stock)
  }, [products])

  const ordersSync = dbStatus.find((t) => t.table === 'orders')

  const exportFinancialsCSV = () => {
    const headers = ['Section', 'Label / Period', 'Amount (INR) / Count', 'Notes']
    const rows: (string | number)[][] = [
      ['Summary', `Range (${rangeStartKey} to ${rangeEndKey} IST)`, filteredOrders.length, 'Orders in active filter'],
      ['Summary', 'Gross Sales (excl Cancelled)', metrics.grossSales, `AOV ${metrics.aov}`],
      ['Summary', 'Auto-Calculated COGS', cogsMetrics.totalCogs, `Gross Profit ${cogsMetrics.grossProfit} (${cogsMetrics.grossMarginPct}% margin)`],
      ['Summary', 'Total Refunded', metrics.totalRefunded, 'Customer refunds & RTO credits'],
      ['Summary', 'Net Sales', metrics.netSales, 'Gross minus Refunds'],
      ['Summary', 'Total Orders (Week / Month / Overall)', periodOrderSummaries.overall.totalOrders, `This Week: ${periodOrderSummaries.week.totalOrders} | This Month: ${periodOrderSummaries.month.totalOrders} | Overall: ${periodOrderSummaries.overall.totalOrders}`],
      ['Summary', 'Prepaid Revenue', metrics.prepaidVolume, `${metrics.prepaidCount} Prepaid orders`],
      ['Summary', 'COD Revenue', metrics.codVolume, `${metrics.codCount} COD orders`],
      ['Summary', 'RTO Logistics Burn', metrics.rtoShippingLoss, `${metrics.rtoRate}% RTO rate (${metrics.rtoOrders.length} orders)`],
      ...monthlyTrackRows.map((mr) => [
        'Monthly Track',
        `"${mr.monthLabel}"`,
        mr.netSales,
        `Orders ${mr.totalOrders} (${mr.validOrders} valid) | Units ${mr.unitsSold} | COGS ${mr.totalCogs} | GP ${mr.grossProfit} (${mr.marginPct}%)`,
      ]),
      ...chartSeries.map((pt) => [
        `Series (${granularity})`,
        `"${pt.fullLabel}"`,
        pt.netRevenue,
        `Gross ${pt.grossRevenue} | Orders ${pt.ordersCount} | Prepaid ${pt.prepaidRevenue} | COD ${pt.codRevenue}`,
      ]),
      ...topPerformers.skus.map((s) => [
        'Top SKU',
        `"${s.name} (${s.sku})"`,
        s.revenue,
        `${s.units} units (${s.brand})`,
      ]),
      ...geoBreakdown.map((g) => [
        'Geography',
        `"${g.city}, ${g.state}"`,
        g.revenue,
        `${g.orders} orders (${g.courierType})`,
      ]),
    ]

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const link = document.createElement('a')
    link.setAttribute('href', encodeURI(csvContent))
    link.setAttribute('download', `TSM_DB_Analytics_IST_${rangeStartKey}_to_${rangeEndKey}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900">
              Analytics, Interactive Charts &amp; RTO Reports (IST)
            </h2>
            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
              UTC +05:30
            </span>
            {ordersSync && (
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-md flex items-center gap-1 ${
                  ordersSync.ok
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}
              >
                {ordersSync.ok ? (
                  <>
                    <CheckCircle2 className="w-3 h-3" /> Live Supabase ({orders.length} orders)
                  </>
                ) : (
                  <>
                    <Database className="w-3 h-3" /> Local Fallback ({ordersSync.error || 'Run SQL Schema'})
                  </>
                )}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            100% live database analytics from PostgreSQL orders, payments, refunds, and catalog SKUs — zero mock data.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onRefreshData && (
            <button
              type="button"
              onClick={onRefreshData}
              disabled={isRefreshing}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-2xs disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{isRefreshing ? 'Syncing DB...' : 'Refresh DB'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={exportFinancialsCSV}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV Report</span>
          </button>
        </div>
      </div>

      {/* Date Range Control Strip */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1.5 mr-1">
            <Calendar className="w-3.5 h-3.5 text-[#0E3231]" /> Timeframe:
          </span>
          {(
            [
              { id: '7d', label: '7 Days' },
              { id: '14d', label: '14 Days' },
              { id: '30d', label: '30 Days' },
              { id: '90d', label: '90 Days' },
              { id: 'all', label: 'All Time' },
              { id: 'custom', label: 'Custom Range' },
            ] as const
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setDatePreset(p.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                datePreset === p.id
                  ? 'bg-[#0E3231] text-[#F0E2C8] shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {datePreset === 'custom' ? (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="border border-slate-300 rounded-lg px-2.5 py-1 text-slate-800 font-semibold"
            />
            <span className="text-slate-400">to</span>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="border border-slate-300 rounded-lg px-2.5 py-1 text-slate-800 font-semibold"
            />
          </div>
        ) : (
          <span className="text-[11px] font-mono text-slate-500">
            {formatShortDayLabel(rangeStartKey)} – {formatShortDayLabel(rangeEndKey)} ({filteredOrders.length} orders)
          </span>
        )}
      </div>

      {/* Top 4 Live Financial KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
            Gross Sales (Excl. Cancelled / Refunded)
          </span>
          <span className="text-2xl font-black text-slate-900 block">
            {formatINR(metrics.grossSales)}
          </span>
          <p className="text-[11px] text-slate-500">
            {metrics.activeOrdersCount} valid orders · AOV {formatINR(metrics.aov)}
            {metrics.excludedCount > 0 ? ` · Excl. ${metrics.excludedCount} cancelled/RTO` : ''}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
            Net Realized Sales
          </span>
          <span className="text-2xl font-black text-[#0E3231] block">
            {formatINR(metrics.netSales)}
          </span>
          <p className="text-[11px] text-rose-600 font-semibold">
            {metrics.excludedValue + metrics.totalRefunded > 0
              ? `Excl. ${formatINR(metrics.excludedValue)} cancelled/refunded`
              : 'Zero cancellations or refunds'}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
            Prepaid vs COD Split
          </span>
          <span className="text-2xl font-black text-emerald-700 block">
            {metrics.prepaidVolume + metrics.codVolume > 0
              ? `${Math.round(
                  (metrics.prepaidVolume / (metrics.prepaidVolume + metrics.codVolume || 1)) * 100
                )}% Prepaid`
              : '0% (No Valid Orders)'}
          </span>
          <p className="text-[11px] text-slate-500">
            {formatINR(metrics.prepaidVolume)} Prepaid · {formatINR(metrics.codVolume)} COD
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-rose-50/60 border border-rose-200 shadow-xs space-y-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-rose-700 block">
            RTO Logistics Burn
          </span>
          <span className="text-2xl font-black text-rose-800 block">
            {formatINR(metrics.rtoShippingLoss)}
          </span>
          <p className="text-[11px] text-rose-700 font-semibold">
            {metrics.rtoRate}% RTO Rate ({metrics.rtoOrders.length} orders)
          </p>
        </div>
      </div>

      {/* Total Orders Tracker (This Week / This Month / Overall) + Gross Profit & Margin % */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Total Orders · This Week
            </span>
            <ShoppingBag className="w-3.5 h-3.5 text-[#0E3231]" />
          </div>
          <span className="text-2xl font-black text-slate-900 block">
            {periodOrderSummaries.week.totalOrders}
          </span>
          <p className="text-[11px] text-slate-500">
            {periodOrderSummaries.week.validCount} valid · {formatINR(periodOrderSummaries.week.netSales)}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Total Orders · This Month
            </span>
            <Calendar className="w-3.5 h-3.5 text-blue-600" />
          </div>
          <span className="text-2xl font-black text-slate-900 block">
            {periodOrderSummaries.month.totalOrders}
          </span>
          <p className="text-[11px] text-slate-500">
            {periodOrderSummaries.thisMonthLabel} · {formatINR(periodOrderSummaries.month.netSales)}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Total Orders · Overall (All-Time)
            </span>
            <ShoppingBag className="w-3.5 h-3.5 text-amber-600" />
          </div>
          <span className="text-2xl font-black text-slate-900 block">
            {periodOrderSummaries.overall.totalOrders}
          </span>
          <p className="text-[11px] text-slate-500">
            {periodOrderSummaries.overall.validCount} active · {formatINR(periodOrderSummaries.overall.netSales)}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800">
              Gross Profit &amp; Margin %
            </span>
            <Calculator className="w-3.5 h-3.5 text-emerald-700" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-emerald-900">
              {formatINR(cogsMetrics.grossProfit)}
            </span>
            <span className="text-xs font-black px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-900">
              {cogsMetrics.grossMarginPct}%
            </span>
          </div>
          <p className="text-[11px] text-emerald-800/80">
            Auto COGS: {formatINR(cogsMetrics.totalCogs)}
            {totalWholesaleSpend > 0 ? ` · Stock Spend ${formatINR(totalWholesaleSpend)}` : ''}
          </p>
        </div>
      </div>

      {/* Interactive Main Sales & Revenue SVG Graph */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#0E3231]" />
              <span>Interactive Performance Graph (IST)</span>
            </h3>
            <p className="text-[11px] text-slate-500">
              Switch metric focus, Daily / Weekly / Monthly bucketing, or Bar vs Area Curve view.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Metric Mode Switcher */}
            <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-bold">
              {(
                [
                  { id: 'revenue', label: 'Revenue' },
                  { id: 'payment', label: 'Prepaid / COD' },
                  { id: 'orders', label: 'Orders Count' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMetricMode(m.id)}
                  className={`px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors ${
                    metricMode === m.id
                      ? 'bg-[#0E3231] text-[#F0E2C8] shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Granularity Switcher */}
            <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-bold">
              {(['daily', 'weekly', 'monthly'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGranularity(g)}
                  className={`px-2.5 py-1.5 rounded-lg capitalize cursor-pointer transition-colors ${
                    granularity === g
                      ? 'bg-slate-900 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>

            {/* Chart Visualization Toggle (Bar vs Area Line) */}
            <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setChartType('bar')}
                title="Bar Graph"
                className={`px-2.5 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer ${
                  chartType === 'bar'
                    ? 'bg-white text-slate-900 shadow-2xs border border-slate-200'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Bar</span>
              </button>
              <button
                type="button"
                onClick={() => setChartType('area')}
                title="Line & Area Graph"
                className={`px-2.5 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer ${
                  chartType === 'area'
                    ? 'bg-white text-slate-900 shadow-2xs border border-slate-200'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <LineChartIcon className="w-3.5 h-3.5" />
                <span>Trend</span>
              </button>
            </div>
          </div>
        </div>

        <RevenueTrendChart
          data={chartSeries}
          chartType={chartType}
          metricMode={metricMode}
        />
      </div>

      {/* Individual Monthly Sales & Gross Profit Track */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#0E3231]" />
              <span>Individual Monthly Sales, Orders &amp; Profit Track (IST)</span>
            </h3>
            <p className="text-[11px] text-slate-500">
              Month-by-month tracking of Total Orders, Bottles Sold, Auto-COGS, Gross Profit, Margin %, and Net Sales.
            </p>
          </div>
          <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-lg bg-slate-900 text-white self-start sm:self-auto">
            {monthlyTrackRows.length} Months Tracked
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-700 uppercase font-semibold text-[10px]">
                <th className="py-3 px-4">Month</th>
                <th className="py-3 px-4">Total Orders</th>
                <th className="py-3 px-4">Bottles Sold</th>
                <th className="py-3 px-4">Gross Sales</th>
                <th className="py-3 px-4">Auto COGS</th>
                <th className="py-3 px-4">Gross Profit &amp; Margin</th>
                <th className="py-3 px-4 text-right">Net Realized Sales</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {monthlyTrackRows.map((row) => (
                <tr key={row.monthKey} className="hover:bg-slate-50/80">
                  <td className="py-3 px-4">
                    <span className="font-bold text-slate-900 block">{row.monthLabel}</span>
                    <span className="text-[10px] font-mono text-slate-400">{row.monthKey}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-black text-slate-900">{row.totalOrders} Orders</span>
                    <span className="text-[10px] text-slate-500 block">
                      {row.validOrders} valid
                      {row.excludedOrders > 0 ? ` · ${row.excludedOrders} cancelled/RTO` : ''}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-700">{row.unitsSold}</td>
                  <td className="py-3 px-4 font-semibold text-slate-800">
                    {formatINR(row.grossRevenue)}
                  </td>
                  <td className="py-3 px-4 font-semibold text-amber-800">
                    {formatINR(row.totalCogs)}
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-black text-emerald-700 mr-1.5">
                      {formatINR(row.grossProfit)}
                    </span>
                    <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">
                      {row.marginPct}%
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-black text-[#0E3231]">
                    {formatINR(row.netSales)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive Payment Split & Fulfillment Health Donuts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <PieChart className="w-4 h-4 text-[#0E3231]" />
            <span>Payment Method Distribution</span>
          </h3>
          <DonutBreakdownChart
            slices={paymentSlices}
            centerTitle="Total Vol"
            centerValue={formatINR(metrics.prepaidVolume + metrics.codVolume)}
          />
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <PieChart className="w-4 h-4 text-blue-600" />
            <span>Order Fulfillment Health Split</span>
          </h3>
          <DonutBreakdownChart
            slices={statusSlices}
            centerTitle="Orders"
            centerValue={`${filteredOrders.length}`}
          />
        </div>
      </div>

      {/* Top Performers & Geographic City/State Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Top Performers */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-600" />
              <span>Top Performers ({performerView === 'brands' ? 'Brands' : 'SKUs'})</span>
            </h3>
            <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setPerformerView('brands')}
                className={`px-2.5 py-1 rounded-md cursor-pointer ${
                  performerView === 'brands' ? 'bg-slate-900 text-white' : 'text-slate-600'
                }`}
              >
                Top Brands
              </button>
              <button
                type="button"
                onClick={() => setPerformerView('skus')}
                className={`px-2.5 py-1 rounded-md cursor-pointer ${
                  performerView === 'skus' ? 'bg-slate-900 text-white' : 'text-slate-600'
                }`}
              >
                Top SKUs
              </button>
            </div>
          </div>

          {topPerformers.brands.length === 0 ? (
            <div className="p-6 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-500">
              No completed orders found in this timeframe to rank top-performing brands or SKUs.
            </div>
          ) : (
            <div className="space-y-3">
              {performerView === 'brands'
                ? topPerformers.brands.slice(0, 8).map((b, i) => {
                    const share =
                      metrics.grossSales > 0
                        ? Math.min(100, Math.round((b.revenue / metrics.grossSales) * 100))
                        : 0
                    return (
                      <div key={b.brand} className="space-y-1 text-xs">
                        <div className="flex justify-between font-bold text-slate-800">
                          <span>
                            #{i + 1} {b.brand}{' '}
                            <span className="text-[10px] font-normal text-slate-500">
                              ({b.units} bottles · {share}%)
                            </span>
                          </span>
                          <span className="text-[#0E3231]">{formatINR(b.revenue)}</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#C8AD77]"
                            style={{ width: `${Math.max(4, share)}%` }}
                          />
                        </div>
                      </div>
                    )
                  })
                : topPerformers.skus.slice(0, 8).map((s, i) => {
                    const share =
                      metrics.grossSales > 0
                        ? Math.min(100, Math.round((s.revenue / metrics.grossSales) * 100))
                        : 0
                    return (
                      <div key={s.sku} className="space-y-1 text-xs">
                        <div className="flex justify-between font-bold text-slate-800">
                          <span className="truncate pr-2">
                            #{i + 1} {s.name}{' '}
                            <span className="font-mono text-[10px] text-slate-500">({s.sku})</span>
                          </span>
                          <span className="text-[#0E3231] shrink-0">
                            {formatINR(s.revenue)} · {s.units}u
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#0E3231]"
                            style={{ width: `${Math.max(4, share)}%` }}
                          />
                        </div>
                        {s.estCost > 0 && (
                          <p className="text-[10px] text-emerald-700 font-semibold">
                            Est. Product Gross Margin: {formatINR(s.revenue - s.estCost)} (
                            {Math.round(((s.revenue - s.estCost) / s.revenue) * 100)}%)
                          </p>
                        )}
                      </div>
                    )
                  })}
            </div>
          )}
        </div>

        {/* Geographic Breakdown */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blue-600" />
              <span>Geographic Breakdown (City &amp; State)</span>
            </h3>
            <span className="text-[10px] font-bold text-slate-500">
              {localOrders.length} Local · {nonLocalOrders.length} National Air
            </span>
          </div>

          {geoBreakdown.length === 0 ? (
            <div className="p-6 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-500">
              No city/state shipping data recorded for this period yet.
            </div>
          ) : (
            <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3.5">City / State</th>
                    <th className="py-2.5 px-3.5">Route</th>
                    <th className="py-2.5 px-3.5">Orders</th>
                    <th className="py-2.5 px-3.5 text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {geoBreakdown.map((g, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3.5">
                        <span className="font-bold text-slate-900 block">{g.city}</span>
                        <span className="text-[10px] text-slate-500">{g.state}</span>
                      </td>
                      <td className="py-2.5 px-3.5">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            g.courierType.includes('Porter')
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-blue-50 text-blue-700'
                          }`}
                        >
                          {g.courierType}
                        </span>
                      </td>
                      <td className="py-2.5 px-3.5 font-bold text-slate-700">{g.orders}</td>
                      <td className="py-2.5 px-3.5 font-black text-slate-900 text-right">
                        {formatINR(g.revenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* RTO Loss Tracker & Real Low Stock Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <PackageX className="w-4 h-4 text-rose-600" />
              <span>RTO &amp; Return-to-Origin Loss Tracker</span>
            </h3>
            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-rose-100 text-rose-800">
              Total Burn: {formatINR(metrics.rtoShippingLoss)}
            </span>
          </div>

          {metrics.rtoOrders.length === 0 ? (
            <div className="p-5 rounded-xl bg-emerald-50/50 border border-emerald-200 text-xs text-emerald-800 font-semibold">
              Zero RTO losses recorded for this period.
            </div>
          ) : (
            <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 text-xs">
              {metrics.rtoOrders.map((o) => {
                const fwd = o.fulfillment?.forwardShippingCost || 0
                const rev = o.fulfillment?.reverseShippingCost || 0
                return (
                  <div key={o.id} className="p-3.5 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-slate-900">
                        {o.id} · {o.customerName} ({o.city})
                      </p>
                      <p className="text-[11px] text-rose-600">
                        {o.fulfillment?.rtoReason || 'Marked RTO / Returned'}
                      </p>
                      <span className="text-[10px] text-slate-400">
                        Fwd: {formatINR(fwd)} + Rev: {formatINR(rev)}
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 font-black text-[11px] block">
                        -{formatINR(fwd + rev)} Loss
                      </span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        Order Val: {formatINR(o.totalAmount)}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <span>Live Low-Stock &amp; Out-of-Stock Queue</span>
            </h3>
            <span className="text-[10px] font-bold text-slate-400 uppercase">
              {lowStockQueue.length} Alerts
            </span>
          </div>
          {lowStockQueue.length === 0 ? (
            <div className="p-5 rounded-xl bg-emerald-50/50 border border-emerald-200 text-xs text-emerald-800 font-semibold">
              All catalog variants and bottles are above low-stock thresholds.
            </div>
          ) : (
            <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 text-xs">
              {lowStockQueue.map((item, idx) => (
                <div key={idx} className="p-3 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-900">{item.name}</p>
                    <p className="text-[11px] text-slate-500 font-mono">
                      {item.sku} · Size: {item.size}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 font-black text-[11px]">
                      {item.stock} Units Left
                    </span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      Threshold: {item.threshold}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
