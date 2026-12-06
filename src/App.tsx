import { useEffect, useMemo, useState } from 'react'

type DatasetRow = { calendar_year: string; cal_month_num: string; supplier?: string; item_code: string; item_description: string; item_type: string; rtl_sales: string; rtl_transfers: string; whs_sales: string }
type MonthlyRow = { year: number; month: number; retail: number; transfers: number; warehouse: number; records: number }
type SupplierRow = { supplier: string; cases: string; retail: string; transfers: string }
type TypeRow = { item_type: string; cases: string; retail: string; transfers: string }
type Summary = { retail: number; transfers: number; warehouse: number; records: number }
type ItemRow = DatasetRow & { retail: number; transfers: number; warehouse: number }

const API = 'https://data.montgomerycountymd.gov/resource/v76h-r7br.json'
const SOURCE = 'https://data.montgomerycountymd.gov/Business-and-Economy/Warehouse-and-Retail-Sales/v76h-r7br'
const DEFAULT_YEAR = new Date().getFullYear()
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const colors = ['#8d5e37', '#4a6359', '#7c6c46', '#9e4f38']
const number = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 })
const decimal = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 })
const formatNumber = (amount: number) => number.format(amount)
const formatDecimal = (amount: number) => decimal.format(amount)
const monthLabel = (year: number, month: number) => `${MONTHS[month - 1]} ${year}`
const value = (raw: string | undefined) => Number.parseFloat(raw ?? '') || 0
const queryUrl = (params: Record<string, string>) => `${API}?${new URLSearchParams(params)}`
const fetchJson = async <T,>(url: string, signal: AbortSignal): Promise<T[]> => {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`API dataset merespons ${response.status}.`)
  const data: unknown = await response.json()
  if (!Array.isArray(data)) throw new Error('Respons dataset bukan daftar data.')
  return data as T[]
}
const whereFor = (year: number, type: string, supplier: string) => [
  type && `item_type='${type.replaceAll("'", "''")}'`,
  supplier && `supplier='${supplier.replaceAll("'", "''")}'`,
  `calendar_year=${year}`,
].filter(Boolean).join(' AND ')
const monthFilter = (months: number[]) => months.length ? ` AND cal_month_num IN (${months.join(',')})` : ' AND cal_month_num IN (0)'
const searchFilter = (query: string) => query.trim().split(/\s+/).filter(Boolean).map((term) => {
  const safe = term.replaceAll("'", "''")
  return `(lower(item_description) LIKE '%${safe.toLowerCase()}%' OR lower(supplier) LIKE '%${safe.toLowerCase()}%' OR item_code='${safe}')`
}).join(' AND ')
const yearsUrl = () => queryUrl({ '$select': 'calendar_year', '$where': 'cal_month_num IS NOT NULL', '$group': 'calendar_year', '$order': 'calendar_year DESC', '$limit': '30' })
const monthlyUrl = (year: number, type: string, supplier: string, query: string) => {
  const search = searchFilter(query)
  return queryUrl({
    '$select': 'calendar_year as year,cal_month_num as month,sum(rtl_sales) as retail,sum(rtl_transfers) as transfers,sum(whs_sales) as warehouse,count(*) as records',
    '$where': `${whereFor(year, type, supplier)}${search ? ` AND ${search}` : ''}`,
    '$group': 'calendar_year,cal_month_num', '$order': 'cal_month_num ASC', '$limit': '12',
  })
}
const totalUrl = (year: number, type: string, supplier: string, months: number[], query: string) => {
  const search = searchFilter(query)
  return queryUrl({ '$select': 'count(*) as records', '$where': `${whereFor(year, type, supplier)}${monthFilter(months)}${search ? ` AND ${search}` : ''}` })
}
const suppliersUrl = (year: number, type: string, months: number[], query: string) => {
  const search = searchFilter(query)
  return queryUrl({
    '$select': 'supplier,sum(whs_sales) as cases,sum(rtl_sales) as retail,sum(rtl_transfers) as transfers', '$where': `${whereFor(year, type, '')}${monthFilter(months)}${search ? ` AND ${search}` : ''} AND supplier IS NOT NULL`,
    '$group': 'supplier', '$order': 'cases DESC', '$limit': '8',
  })
}
const typesUrl = (year: number, supplier: string, months: number[], query: string) => {
  const search = searchFilter(query)
  return queryUrl({
    '$select': 'item_type,sum(whs_sales) as cases,sum(rtl_sales) as retail,sum(rtl_transfers) as transfers', '$where': `${whereFor(year, '', supplier)}${monthFilter(months)}${search ? ` AND ${search}` : ''} AND item_type IS NOT NULL`,
    '$group': 'item_type', '$order': 'cases DESC', '$limit': '8',
  })
}
const itemUrl = (year: number, type: string, supplier: string, query: string, offset: number, months: number[]) => {
  const search = searchFilter(query)
  const monthWhere = monthFilter(months)
  const itemWhere = `${whereFor(year, type, supplier)}${monthWhere}${search ? ` AND ${search}` : ''}`
  return queryUrl({
    '$select': 'calendar_year,cal_month_num,supplier,item_code,item_description,item_type,rtl_sales,rtl_transfers,whs_sales',
    '$where': itemWhere,
    '$order': 'cal_month_num DESC,whs_sales DESC,item_description ASC', '$limit': '5', '$offset': String(offset),
  })
}
const emptySummary: Summary = { retail: 0, transfers: 0, warehouse: 0, records: 0 }
const summarize = (rows: MonthlyRow[]): Summary => rows.reduce((sum, row) => ({
  retail: sum.retail + value(String(row.retail)), transfers: sum.transfers + value(String(row.transfers)),
  warehouse: sum.warehouse + value(String(row.warehouse)), records: sum.records + value(String(row.records)),
}), { ...emptySummary })
const finiteItems = (rows: DatasetRow[]): ItemRow[] => rows.map((row) => ({
  ...row, retail: value(row.rtl_sales), transfers: value(row.rtl_transfers), warehouse: value(row.whs_sales),
}))
const escapeCsv = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`

function Icon({ name }: { name: string }) {
  const paths: Record<string, string> = { box: 'M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z M3.3 7 12 12l8.7-5 M12 22V12', chart: 'M3 3v18h18 M8 15l4-4 4 3 5-7', coin: 'M12 8c-3 0-5 1-5 2.5S9 13 12 13s5 1 5 2.5S15 18 12 18m0-12v14m8-10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z', search: 'm21 21-4.3-4.3 M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z', download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M7 10l5 5 5-5 M12 15V3' }
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="icon" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}

function App() {
  const [year, setYear] = useState(DEFAULT_YEAR)
  const [years, setYears] = useState<number[]>([])
  const [period, setPeriod] = useState(12)
  const [availableMonths, setAvailableMonths] = useState<number[]>([])
  const [itemType, setItemType] = useState('')
  const [supplier, setSupplier] = useState('')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const [monthly, setMonthly] = useState<MonthlyRow[]>([])
  const [recordCount, setRecordCount] = useState(0)
  const [suppliers, setSuppliers] = useState<SupplierRow[]>([])
  const [types, setTypes] = useState<TypeRow[]>([])
  const [items, setItems] = useState<ItemRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [itemLoading, setItemLoading] = useState(false)
  const [exporting, setExporting] = useState(false)
  const pageSize = 5
  const selectedMonths = availableMonths.slice(-period)
  const search = query.trim()

  useEffect(() => {
    const controller = new AbortController()
    fetchJson<{ calendar_year: string }>(yearsUrl(), controller.signal).then((rows) => {
      const available = [...new Set(rows.map((row) => Number(row.calendar_year)).filter(Number.isFinite))].sort((a, b) => b - a)
      setYears(available)
      if (available.length && !available.includes(year)) setYear(available.includes(DEFAULT_YEAR) ? DEFAULT_YEAR : available[0])
    }).catch((reason: unknown) => {
      if (!(reason instanceof DOMException && reason.name === 'AbortError')) setError(reason instanceof Error ? reason.message : 'Gagal memuat tahun dataset.')
    })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')
    fetchJson<MonthlyRow>(monthlyUrl(year, itemType, supplier, search), controller.signal).then(async (monthlyData) => {
      const monthsWithRows = [...new Set(monthlyData.map((row) => Number(row.month)))].sort((a, b) => a - b)
      const months = monthsWithRows.slice(-period)
      const [counts, supplierData, typeData] = await Promise.all([
        fetchJson<{ records: string }>(totalUrl(year, itemType, supplier, months, search), controller.signal),
        fetchJson<SupplierRow>(suppliersUrl(year, itemType, months, search), controller.signal),
        fetchJson<TypeRow>(typesUrl(year, supplier, months, search), controller.signal),
      ])
      if (controller.signal.aborted) return
      setAvailableMonths(monthsWithRows)
      setMonthly(monthlyData)
      setRecordCount(value(counts[0]?.records))
      setSuppliers(supplierData.filter((row) => row.supplier))
      setTypes(typeData.filter((row) => row.item_type))
    }).catch((reason: unknown) => {
      if (reason instanceof DOMException && reason.name === 'AbortError') return
      setError(reason instanceof Error ? reason.message : 'Gagal memuat dataset.')
      setMonthly([])
      setRecordCount(0)
      setSuppliers([])
      setTypes([])
    }).finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [year, itemType, supplier, period, query])

  useEffect(() => {
    const controller = new AbortController()
    setItemLoading(true)
    fetchJson<DatasetRow>(itemUrl(year, itemType, supplier, query.trim(), page * pageSize, selectedMonths), controller.signal)
      .then((data) => setItems(finiteItems(data)))
      .catch((reason: unknown) => { if (!(reason instanceof DOMException && reason.name === 'AbortError')) setItems([]) })
      .finally(() => { if (!controller.signal.aborted) setItemLoading(false) })
    return () => controller.abort()
  }, [year, itemType, supplier, query, page, period, availableMonths])

  const visibleMonthly = useMemo(() => monthly.filter((row) => selectedMonths.includes(Number(row.month))), [monthly, selectedMonths])
  const summary = useMemo(() => summarize(visibleMonthly), [visibleMonthly])
  const activeTypes = itemType ? types.filter((row) => row.item_type === itemType) : types
  const activeSuppliers = suppliers
  const maxMonthly = Math.max(1, ...visibleMonthly.map((row) => value(String(row.warehouse))))
  const topSuppliers = activeSuppliers.slice(0, 5)
  const maxSupplier = Math.max(1, ...topSuppliers.map((row) => value(row.cases)))
  const maxSupplierRetail = Math.max(1, ...topSuppliers.map((row) => value(row.retail)))
  const maxSupplierTransfers = Math.max(1, ...topSuppliers.map((row) => value(row.transfers)))
  const maxType = Math.max(1, ...activeTypes.map((row) => value(row.cases)))
  const maxTypeRetail = Math.max(1, ...activeTypes.map((row) => value(row.retail)))
  const maxTypeTransfers = Math.max(1, ...activeTypes.map((row) => value(row.transfers)))
  const totalPages = Math.max(1, Math.ceil(recordCount / pageSize))
  const pageRange = recordCount ? `${page * pageSize + 1}–${Math.min((page + 1) * pageSize, recordCount)}` : '0'
  const reset = () => { setYear(DEFAULT_YEAR); setPeriod(12); setItemType(''); setSupplier(''); setQuery(''); setPage(0) }
  const exportCsv = async () => {
    const controller = new AbortController()
    setExporting(true)
    try {
      const exportUrl = queryUrl({
        '$select': 'calendar_year,cal_month_num,supplier,item_code,item_description,item_type,rtl_sales,rtl_transfers,whs_sales',
        '$where': `${whereFor(year, itemType, supplier)}${monthFilter(selectedMonths)}${searchFilter(query) ? ` AND ${searchFilter(query)}` : ''}`,
        '$order': 'cal_month_num DESC,whs_sales DESC,item_description ASC', '$limit': '50000',
      })
      const data = await fetchJson<DatasetRow>(exportUrl, controller.signal)
      const csv = [['Tahun', 'Bulan', 'Pemasok', 'Kode produk', 'Deskripsi produk', 'Jenis produk', 'Penjualan retail (cases)', 'Transfer retail (cases)', 'Penjualan gudang (cases)'], ...data.map((row) => [row.calendar_year, MONTHS[Number(row.cal_month_num) - 1], row.supplier ?? '', row.item_code, row.item_description, row.item_type, row.rtl_sales, row.rtl_transfers, row.whs_sales])].map((row) => row.map(escapeCsv).join(',')).join('\n')
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
      const link = document.createElement('a'); link.href = url; link.download = `warehouse-retail-${year}.csv`; link.click(); URL.revokeObjectURL(url)
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Ekspor CSV gagal.') }
    finally { setExporting(false) }
  }

  return <main className="app-shell" id="dashboard">
    <div className="content real-data-dashboard">
      <section className="page-heading"><div><h1>Retail &amp; Warehouse <em>Analytics</em></h1><p>Penjualan dan pergerakan produk dari dataset resmi Montgomery County, Maryland.</p></div><button type="button" className="export-button" onClick={exportCsv} disabled={loading || exporting || Boolean(error)}><Icon name="download" /> {exporting ? 'Menyiapkan CSV…' : 'Ekspor CSV'}</button></section>
      <section className="dataset-source"><span>Sumber resmi · Public domain</span><a href={SOURCE} target="_blank" rel="noreferrer">Warehouse and Retail Sales</a><span>Nilai produk dalam cases; bukan USD atau IDR. Baris data: item-pemasok per bulan.</span></section>
      <section className="filters" aria-label="Filter dashboard"><div className="filter-heading"><span>Filter data</span><button type="button" onClick={reset}>Reset filter</button></div><div className="filter-controls real-data-filters">
        <label>Tahun<select value={year} onChange={(event) => { setYear(Number(event.target.value)); setPage(0) }}>{years.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
        <label>Periode<select value={period} onChange={(event) => { setPeriod(Number(event.target.value)); setPage(0) }}><option value={3}>3 bulan tersedia terakhir</option><option value={6}>6 bulan tersedia terakhir</option><option value={12}>Semua bulan tersedia</option></select></label>
        <label>Jenis produk<select value={itemType} onChange={(event) => { setItemType(event.target.value); setSupplier(''); setPage(0) }}><option value="">Semua jenis produk</option>{types.map((row) => <option key={row.item_type} value={row.item_type}>{row.item_type}</option>)}</select></label>
        <label>Pemasok<select value={supplier} onChange={(event) => { setSupplier(event.target.value); setPage(0) }}><option value="">Semua pemasok</option>{suppliers.map((row) => <option key={row.supplier} value={row.supplier}>{row.supplier}</option>)}</select></label>
        <label className="search-field"><span>Cari kode / produk</span><div><Icon name="search" /><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(0) }} placeholder="Nama produk atau kode item..." /></div></label>
      </div></section>
      {error && <section className="panel dataset-error" role="alert"><strong>Dataset tidak dapat dimuat.</strong><span>{error}</span><button type="button" onClick={reset}>Coba lagi</button></section>}
      <section className="kpi-grid" aria-label="Metrik utama">
        <article className="kpi-card kpi-primary"><div className="kpi-top"><span>Penjualan gudang</span><span className="kpi-icon sand"><Icon name="chart" /></span></div><strong>{loading ? 'Memuat…' : formatDecimal(summary.warehouse)} <small>cases</small></strong><div className="kpi-foot">Kasus produk dijual gudang ke pemegang lisensi</div></article>
        <article className="kpi-card"><div className="kpi-top"><span>Penjualan retail</span><span className="kpi-icon sage"><Icon name="coin" /></span></div><strong>{loading ? 'Memuat…' : formatDecimal(summary.retail)} <small>cases</small></strong><div className="kpi-foot">Kasus produk terjual di gerai DLC</div></article>
        <article className="kpi-card"><div className="kpi-top"><span>Transfer ke retail</span><span className="kpi-icon olive"><Icon name="box" /></span></div><strong>{loading ? 'Memuat…' : formatDecimal(summary.transfers)} <small>cases</small></strong><div className="kpi-foot">Kasus produk dipindahkan ke gerai DLC</div></article>
      </section>
      <section className="charts-grid real-data-charts">
        <article className="panel monthly-panel"><div className="panel-header"><div><h2>Tren pergerakan bulanan</h2><p>Jumlah cases · kategori penjualan gudang dan retail</p></div><span className="chart-unit">Cases</span></div>
          {loading ? <div className="dataset-state">Memuat agregat resmi…</div> : visibleMonthly.length === 0 ? <div className="dataset-state"><span>Tidak ada pergerakan bulanan untuk filter ini.</span><button type="button" onClick={reset}>Reset filter</button></div> : <div className="real-monthly-chart">{visibleMonthly.map((row) => <div className="real-month-column" key={`${row.year}-${row.month}`}><div className="real-month-values"><span title={`Gudang ${formatDecimal(value(String(row.warehouse)))} cases`} style={{ height: `${value(String(row.warehouse)) / maxMonthly * 100}%`, background: colors[0] }} /><span title={`Retail ${formatDecimal(value(String(row.retail)))} cases`} style={{ height: `${value(String(row.retail)) / maxMonthly * 100}%`, background: colors[1] }} /></div><b>{MONTHS[row.month - 1]}</b><small>{formatNumber(value(String(row.records)))} baris</small></div>)}</div>}
          <div className="real-legend"><span><i style={{ background: colors[0] }} /> Penjualan gudang</span><span><i style={{ background: colors[1] }} /> Penjualan retail</span></div>
        </article>
        <article className="panel movement-panel real-metrics-panel"><div className="panel-header"><div><h2>Saluran distribusi</h2><p>Semua nilai dalam cases produk</p></div><span className="chart-unit">Cases</span></div><div className="real-channel-list">{[{ label: 'Penjualan gudang', amount: summary.warehouse, color: colors[0] }, { label: 'Penjualan retail', amount: summary.retail, color: colors[1] }, { label: 'Transfer retail', amount: summary.transfers, color: colors[2] }].map((row) => { const total = Math.max(1, summary.warehouse, summary.retail, summary.transfers); return <div className="real-channel-row" key={row.label}><div><span>{row.label}</span><b>{loading ? 'Memuat…' : formatDecimal(row.amount)}</b></div><div className="product-track"><i style={{ width: `${row.amount / total * 100}%`, background: row.color }} /></div></div> })}</div></article>
        <article className="panel suppliers-panel real-list-panel"><div className="panel-header"><div><h2>Penjualan per pemasok</h2><p>Top 5 pemasok · klik untuk filter</p></div><span className="chart-unit">Cases</span></div>
          {loading ? <div className="dataset-state">Memuat daftar pemasok…</div> : topSuppliers.length === 0 ? <div className="dataset-state"><span>Tidak ada pemasok untuk filter ini.</span><button type="button" onClick={reset}>Reset filter</button></div> : <><div className="supplier-list">{topSuppliers.map((row, index) => <button type="button" key={row.supplier} aria-pressed={supplier === row.supplier} className={`supplier-row ${supplier === row.supplier ? 'selected' : ''}`} onClick={() => { setSupplier(supplier === row.supplier ? '' : row.supplier); setPage(0) }}><span className="supplier-name" title={row.supplier}>{row.supplier}</span><span className="bar-track"><i style={{ width: `${value(row.cases) / maxSupplier * 100}%`, background: colors[index % colors.length] }} /></span><b>{formatDecimal(value(row.cases))}</b></button>)}</div><div className="supplier-channel-chart"><div className="supplier-channel-title">Perbandingan kanal · top 5</div><div className="category-comparison-legend"><span><i style={{ background: colors[0] }} />Gudang</span><span><i style={{ background: colors[1] }} />Retail</span><span><i style={{ background: colors[2] }} />Transfer</span></div>{topSuppliers.map((row) => <div className="supplier-channel-row" key={row.supplier}><span title={row.supplier}>{row.supplier}</span><div><i title={`Gudang ${formatDecimal(value(row.cases))}`} style={{ width: `${value(row.cases) / maxSupplier * 100}%`, background: colors[0] }} /><i title={`Retail ${formatDecimal(value(row.retail))}`} style={{ width: `${value(row.retail) / maxSupplierRetail * 100}%`, background: colors[1] }} /><i title={`Transfer ${formatDecimal(value(row.transfers))}`} style={{ width: `${value(row.transfers) / maxSupplierTransfers * 100}%`, background: colors[2] }} /></div></div>)}</div></>}
        </article>
        <article className="panel products-panel real-list-panel"><div className="panel-header"><div><h2>Perbandingan per kategori</h2><p>Kasus produk menurut kanal distribusi</p></div><span className="chart-unit">Cases</span></div>
          {loading ? <div className="dataset-state">Memuat kategori produk…</div> : activeTypes.length === 0 ? <div className="dataset-state"><span>Tidak ada kategori untuk filter ini.</span><button type="button" onClick={reset}>Reset filter</button></div> : <><div className="category-comparison-legend"><span><i style={{ background: colors[0] }} />Gudang</span><span><i style={{ background: colors[1] }} />Retail</span><span><i style={{ background: colors[2] }} />Transfer</span></div><div className="category-comparison">{activeTypes.map((row) => <button type="button" aria-pressed={itemType === row.item_type} className={`category-row ${itemType === row.item_type ? 'selected' : ''}`} key={row.item_type} aria-label={`${row.item_type}: gudang ${formatDecimal(value(row.cases))} cases, retail ${formatDecimal(value(row.retail))}, transfer ${formatDecimal(value(row.transfers))}. Klik untuk filter.`} onClick={() => { setItemType(itemType === row.item_type ? '' : row.item_type); setPage(0) }}><span className="category-name">{row.item_type}</span><span className="category-bars"><i title={`Gudang ${formatDecimal(value(row.cases))} cases`} style={{ width: `${value(row.cases) / maxType * 100}%`, background: colors[0] }} /><i title={`Retail ${formatDecimal(value(row.retail))} cases`} style={{ width: `${value(row.retail) / maxTypeRetail * 100}%`, background: colors[1] }} /><i title={`Transfer ${formatDecimal(value(row.transfers))} cases`} style={{ width: `${value(row.transfers) / maxTypeTransfers * 100}%`, background: colors[2] }} /></span><span className="category-values">{formatDecimal(value(row.cases))} / {formatDecimal(value(row.retail))} / {formatDecimal(value(row.transfers))}</span></button>)}</div></>}
        </article>
      </section>
      <section className="table-panel panel real-table-panel"><div className="panel-header table-header"><div><h2>Detail produk dan pemasok</h2><p>Setiap baris adalah item-pemasok per bulan; bukan ID transaksi.</p></div><span className="table-count">{loading ? 'Memuat…' : `${formatNumber(recordCount)} baris`}</span></div><div className="table-scroll"><table><thead><tr><th scope="col">Tahun / bulan</th><th scope="col">Pemasok</th><th scope="col">Produk</th><th scope="col">Kategori</th><th scope="col">Retail</th><th scope="col">Transfer</th><th scope="col">Gudang</th></tr></thead><tbody>{items.length ? items.map((row, index) => <tr key={`${row.calendar_year}-${row.cal_month_num}-${row.item_code}-${row.supplier}-${index}`}><td className="transaction-id">{monthLabel(Number(row.calendar_year), Number(row.cal_month_num))}</td><td>{row.supplier || 'Tidak tercatat'}</td><td>{row.item_description}<small className="item-code">Kode {row.item_code}</small></td><td>{row.item_type}</td><td className="money-cell">{formatDecimal(row.retail)}</td><td className="money-cell">{formatDecimal(row.transfers)}</td><td className="money-cell">{formatDecimal(row.warehouse)}</td></tr>) : <tr><td colSpan={7} className="empty-row">{itemLoading ? 'Memuat detail data…' : 'Tidak ada baris untuk filter ini.'}</td></tr>}</tbody></table></div><div className="pagination"><span>Menampilkan {pageRange} dari {formatNumber(recordCount)} baris</span><div><button type="button" onClick={() => setPage((current) => Math.max(0, current - 1))} disabled={page === 0 || itemLoading}>Sebelumnya</button><span>Halaman {page + 1} / {totalPages}</span><button type="button" onClick={() => setPage((current) => Math.min(totalPages - 1, current + 1))} disabled={page >= totalPages - 1 || itemLoading}>Berikutnya</button></div></div></section>
      <footer className="page-footer"><span>Warehouse and Retail Sales · Montgomery County, Maryland · Public domain.</span><span><a href={SOURCE} target="_blank" rel="noreferrer">Sumber data resmi</a></span></footer>
    </div>
  </main>
}

export default App
