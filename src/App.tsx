import { useMemo, useState } from 'react'

type Shipment = { id: string; supplier: string; product: string; region: string; movement: string; sales: number; quantity: number; month: string; warehouse: string }

// ponytail: sample records stand in for a connected source; replace when a real dataset is available.
const shipments: Shipment[] = [
  { id: 'SC-2401', supplier: 'Nusantara Foods', product: 'Beras Premium', region: 'DKI Jakarta', movement: 'Inbound', sales: 284000000, quantity: 18400, month: 'Jan', warehouse: 'Jakarta' },
  { id: 'SC-2402', supplier: 'Agri Makmur', product: 'Minyak Goreng', region: 'Sumatera Utara', movement: 'Outbound', sales: 198000000, quantity: 12600, month: 'Jan', warehouse: 'Medan' },
  { id: 'SC-2403', supplier: 'Nusantara Foods', product: 'Gula Pasir', region: 'Jawa Timur', movement: 'Outbound', sales: 176000000, quantity: 9800, month: 'Feb', warehouse: 'Surabaya' },
  { id: 'SC-2404', supplier: 'Sumber Pangan', product: 'Beras Premium', region: 'Kalimantan Timur', movement: 'Inbound', sales: 232000000, quantity: 15100, month: 'Feb', warehouse: 'Balikpapan' },
  { id: 'SC-2405', supplier: 'Agri Makmur', product: 'Tepung Terigu', region: 'Jawa Timur', movement: 'Outbound', sales: 147000000, quantity: 8700, month: 'Mar', warehouse: 'Jakarta' },
  { id: 'SC-2406', supplier: 'Bumi Sejahtera', product: 'Minyak Goreng', region: 'Sulawesi Selatan', movement: 'Inbound', sales: 213000000, quantity: 13900, month: 'Mar', warehouse: 'Makassar' },
  { id: 'SC-2407', supplier: 'Sumber Pangan', product: 'Susu UHT', region: 'Sumatera Utara', movement: 'Outbound', sales: 128000000, quantity: 7200, month: 'Apr', warehouse: 'Medan' },
  { id: 'SC-2408', supplier: 'Nusantara Foods', product: 'Tepung Terigu', region: 'Jawa Timur', movement: 'Inbound', sales: 265000000, quantity: 16400, month: 'Apr', warehouse: 'Surabaya' },
  { id: 'SC-2409', supplier: 'Bumi Sejahtera', product: 'Gula Pasir', region: 'Kalimantan Timur', movement: 'Outbound', sales: 119000000, quantity: 6800, month: 'Mei', warehouse: 'Balikpapan' },
  { id: 'SC-2410', supplier: 'Agri Makmur', product: 'Beras Premium', region: 'Sulawesi Selatan', movement: 'Inbound', sales: 221000000, quantity: 14300, month: 'Mei', warehouse: 'Makassar' },
  { id: 'SC-2411', supplier: 'Sumber Pangan', product: 'Minyak Goreng', region: 'Jawa Timur', movement: 'Outbound', sales: 186000000, quantity: 11200, month: 'Jun', warehouse: 'Jakarta' },
  { id: 'SC-2412', supplier: 'Bumi Sejahtera', product: 'Susu UHT', region: 'Sumatera Utara', movement: 'Inbound', sales: 164000000, quantity: 9400, month: 'Jun', warehouse: 'Medan' },
  { id: 'SC-2413', supplier: 'Agri Makmur', product: 'Beras Premium', region: 'Jawa Barat', movement: 'Inbound', sales: 242000000, quantity: 15800, month: 'Jan', warehouse: 'Bandung' },
  { id: 'SC-2414', supplier: 'Nusantara Foods', product: 'Gula Pasir', region: 'Jawa Tengah', movement: 'Outbound', sales: 136000000, quantity: 9200, month: 'Feb', warehouse: 'Semarang' },
  { id: 'SC-2415', supplier: 'Sumber Pangan', product: 'Minyak Goreng', region: 'Sumatera Selatan', movement: 'Inbound', sales: 174000000, quantity: 11600, month: 'Mar', warehouse: 'Palembang' },
  { id: 'SC-2416', supplier: 'Bumi Sejahtera', product: 'Susu UHT', region: 'Kalimantan Barat', movement: 'Outbound', sales: 98000000, quantity: 6400, month: 'Apr', warehouse: 'Pontianak' },
  { id: 'SC-2417', supplier: 'Agri Makmur', product: 'Tepung Terigu', region: 'Bali', movement: 'Inbound', sales: 108000000, quantity: 7100, month: 'Mei', warehouse: 'Denpasar' },
  { id: 'SC-2418', supplier: 'Bumi Sejahtera', product: 'Beras Premium', region: 'Jawa Barat', movement: 'Outbound', sales: 158000000, quantity: 10400, month: 'Jun', warehouse: 'Bandung' },
  { id: 'SC-2419', supplier: 'Sumber Pangan', product: 'Minyak Goreng', region: 'Jawa Tengah', movement: 'Inbound', sales: 121000000, quantity: 8100, month: 'Apr', warehouse: 'Semarang' },
  { id: 'SC-2420', supplier: 'Nusantara Foods', product: 'Gula Pasir', region: 'Sumatera Selatan', movement: 'Outbound', sales: 112000000, quantity: 7400, month: 'Mei', warehouse: 'Palembang' },
  { id: 'SC-2421', supplier: 'Agri Makmur', product: 'Susu UHT', region: 'Kalimantan Barat', movement: 'Inbound', sales: 94000000, quantity: 6200, month: 'Jun', warehouse: 'Pontianak' },
  { id: 'SC-2422', supplier: 'Bumi Sejahtera', product: 'Tepung Terigu', region: 'Bali', movement: 'Outbound', sales: 86000000, quantity: 5600, month: 'Jun', warehouse: 'Denpasar' },
]
const provinces = ['Aceh', 'Sumatera Utara', 'Sumatera Barat', 'Riau', 'Jambi', 'Sumatera Selatan', 'Bengkulu', 'Lampung', 'Kepulauan Bangka Belitung', 'Kepulauan Riau', 'DKI Jakarta', 'Jawa Barat', 'Jawa Tengah', 'DI Yogyakarta', 'Jawa Timur', 'Banten', 'Bali', 'Nusa Tenggara Barat', 'Nusa Tenggara Timur', 'Kalimantan Barat', 'Kalimantan Tengah', 'Kalimantan Selatan', 'Kalimantan Timur', 'Kalimantan Utara', 'Sulawesi Utara', 'Sulawesi Tengah', 'Sulawesi Selatan', 'Sulawesi Tenggara', 'Gorontalo', 'Sulawesi Barat', 'Maluku', 'Maluku Utara', 'Papua', 'Papua Barat', 'Papua Selatan', 'Papua Tengah', 'Papua Pegunungan', 'Papua Barat Daya']
const warehouses = ['Jakarta', 'Medan', 'Surabaya', 'Balikpapan', 'Makassar', 'Bandung', 'Semarang', 'Palembang', 'Pontianak', 'Denpasar']
const demoShipments = provinces.flatMap((province, index) => shipments.some((row) => row.region === province) ? [] : [
  { id: `SC-P${String(index + 1).padStart(2, '0')}-IN`, supplier: 'Nusantara Foods', product: 'Beras Premium', region: province, movement: 'Inbound', sales: 92000000 + index * 3100000, quantity: 5200 + index * 170, month: 'Jan', warehouse: warehouses[index % warehouses.length] },
  { id: `SC-P${String(index + 1).padStart(2, '0')}-OUT`, supplier: 'Agri Makmur', product: 'Minyak Goreng', region: province, movement: 'Outbound', sales: 68000000 + index * 2300000, quantity: 3600 + index * 130, month: 'Jun', warehouse: warehouses[index % warehouses.length] },
])
const allShipments = [...shipments, ...demoShipments] as Shipment[]; // ponytail: generated province rows are illustrative; replace with verified operational records.
const colors = ['#a57950', '#667d74', '#baa985', '#a8a49a']
const idr = (value: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value)
const shortIdr = (value: number) => `Rp${(value / 1_000_000_000).toFixed(2)} M`
const normalizeSearch = (value: string) => value.trim().toLocaleLowerCase('id-ID')
const matchesSearch = (row: Shipment, query: string) => {
  const terms = normalizeSearch(query).split(' ').filter(Boolean)
  const haystack = normalizeSearch([row.id, row.supplier, row.product, row.region, row.warehouse, row.month, row.movement, row.movement === 'Inbound' ? 'masuk' : 'keluar', row.quantity, row.sales].join(' '))
  return terms.every((term) => haystack.includes(term))
}

function Icon({ name }: { name: string }) {
  const paths: Record<string, string> = { box: 'M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z M3.3 7 12 12l8.7-5 M12 22V12', truck: 'M10 17h4V5H2v12h3 M14 9h4l4 4v4h-3 M7 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0Zm9 0a2 2 0 1 0 4 0 2 2 0 0 0-4 0Z', chart: 'M3 3v18h18 M8 15l4-4 4 3 5-7', coin: 'M12 8c-3 0-5 1-5 2.5S9 13 12 13s5 1 5 2.5S15 18 12 18m0-12v14m8-10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z', search: 'm21 21-4.3-4.3 M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z', download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M7 10l5 5 5-5 M12 15V3' }
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="icon" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}

function App() {
  const [region, setRegion] = useState('Semua wilayah')
  const [period, setPeriod] = useState('6 bulan terakhir')
  const [query, setQuery] = useState('')
  const [movement, setMovement] = useState('Semua pergerakan')
  const [supplier, setSupplier] = useState('')
  const [page, setPage] = useState(0)
  const pageSize = 5
  const availableMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun']
  const monthCount = period === 'Semua data' ? availableMonths.length : Number.parseInt(period, 10)
  const months = availableMonths.slice(-monthCount)
  const rows = useMemo(() => allShipments.filter((r) => months.includes(r.month) && (region === 'Semua wilayah' || r.region === region) && (movement === 'Semua pergerakan' || r.movement === movement) && (!supplier || r.supplier === supplier) && (!query || matchesSearch(r, query))), [region, months, movement, supplier, query])
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize))
  const currentPage = Math.min(page, totalPages - 1)
  const pageRows = rows.slice(currentPage * pageSize, (currentPage + 1) * pageSize)
  const sales = rows.reduce((sum, r) => sum + r.sales, 0)
  const quantity = rows.reduce((sum, r) => sum + r.quantity, 0)
  const transactions = rows.length
  const supplierTotals = ['Nusantara Foods', 'Agri Makmur', 'Sumber Pangan', 'Bumi Sejahtera'].map((name) => ({ name, value: rows.filter((r) => r.supplier === name).reduce((sum, r) => sum + r.sales, 0) }))
  const productTotals = ['Beras Premium', 'Minyak Goreng', 'Gula Pasir', 'Tepung Terigu', 'Susu UHT'].map((name) => ({ name, value: rows.filter((r) => r.product === name).reduce((sum, r) => sum + r.quantity, 0) }))
  const movements = ['Inbound', 'Outbound'].map((name) => ({ name, value: rows.filter((r) => r.movement === name).length }))
  const maxSupplier = Math.max(1, ...supplierTotals.map((x) => x.value))
  const maxProduct = Math.max(1, ...productTotals.map((x) => x.value))
  const reset = () => { setRegion('Semua wilayah'); setPeriod('6 bulan terakhir'); setMovement('Semua pergerakan'); setSupplier(''); setQuery(''); setPage(0) }
  const exportCsv = () => {
    const content = [['ID Transaksi', 'Pemasok', 'Produk', 'Wilayah', 'Pergerakan', 'Penjualan (IDR)', 'Kuantitas', 'Bulan', 'Gudang'], ...rows.map((r) => [r.id, r.supplier, r.product, r.region, r.movement, r.sales, r.quantity, r.month, r.warehouse])].map((line) => line.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(',')).join('\n')
    const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' })); link.download = 'supply-chain-filtered.csv'; link.click(); URL.revokeObjectURL(link.href)
  }
  const totalMove = Math.max(1, movements.reduce((s, x) => s + x.value, 0))
  const inboundPct = movements[0].value / totalMove * 100
  const circumference = 2 * Math.PI * 42
  const warehouseTotals = Object.values(rows.reduce<Record<string, { warehouse: string; qtyIn: number; qtyOut: number }>>((totals, row) => {
    const total = totals[row.warehouse] ?? (totals[row.warehouse] = { warehouse: row.warehouse, qtyIn: 0, qtyOut: 0 })
    if (row.movement === 'Inbound') total.qtyIn += row.quantity
    else total.qtyOut += row.quantity
    return totals
  }, {})).sort((a, b) => (b.qtyIn + b.qtyOut) - (a.qtyIn + a.qtyOut) || a.warehouse.localeCompare(b.warehouse)).map((warehouse, index, sorted) => ({
    ...warehouse,
    throughput: warehouse.qtyIn + warehouse.qtyOut,
    cluster: index < Math.ceil(sorted.length / 3) ? 'High' : index < Math.ceil(sorted.length * 2 / 3) ? 'Moderate' : 'Low',
  }))
  const maxQtyIn = Math.max(1, ...warehouseTotals.map((w) => w.qtyIn))
  const maxQtyOut = Math.max(1, ...warehouseTotals.map((w) => w.qtyOut))
  const points = warehouseTotals.map((warehouse) => ({
    ...warehouse,
    x: 72 + (warehouse.qtyIn / maxQtyIn) * 500,
    y: 270 - (warehouse.qtyOut / maxQtyOut) * 215,
  }))
  const clusters = ['High', 'Moderate', 'Low'].map((name) => {
    const members = points.filter((point) => point.cluster === name)
    const center = members.length ? { x: members.reduce((sum, point) => sum + point.x, 0) / members.length, y: members.reduce((sum, point) => sum + point.y, 0) / members.length } : { x: 0, y: 0 }
    const rx = members.length ? Math.max(58, ...members.map((point) => Math.abs(point.x - center.x) + 42)) : 58
    const ry = members.length ? Math.max(48, ...members.map((point) => Math.abs(point.y - center.y) + 38)) : 48
    return { name, members, ...center, rx, ry }
  }).filter((cluster) => cluster.members.length)
  const clusterColors: Record<string, string> = { High: '#a57950', Moderate: '#667d74', Low: '#baa985' }

  return <main className="app-shell" id="dashboard">
      <div className="content">
        <section className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> PUSAT KENDALI OPERASIONAL</div><h1>Supply Chain <em>Analytics</em></h1><p>Pantau aliran barang, performa pemasok, dan distribusi dalam satu tampilan.</p></div><button className="export-button" onClick={exportCsv}><Icon name="download" /> Ekspor data</button></section>

        <section className="filters" aria-label="Filter dashboard"><div className="filter-heading"><span>FILTER DATA</span><button onClick={reset}>Reset filter</button></div><div className="filter-controls"><label>Periode<select value={period} onChange={(e) => { setPeriod(e.target.value); setPage(0) }}><option>1 bulan terakhir</option><option>2 bulan terakhir</option><option>3 bulan terakhir</option><option>4 bulan terakhir</option><option>5 bulan terakhir</option><option>6 bulan terakhir</option><option>Semua data</option></select></label><label>Provinsi<select value={region} onChange={(e) => { setRegion(e.target.value); setPage(0) }}><option>Semua wilayah</option>{provinces.map((province) => <option key={province}>{province}</option>)}</select></label><label className="search-field"><span>Cari data</span><div><Icon name="search" /><input value={query} onChange={(e) => { setQuery(e.target.value); setPage(0) }} placeholder="ID, produk, pemasok, provinsi, gudang..." /></div></label></div></section>

        <section className="kpi-grid" aria-label="Metrik utama">
          <article className="kpi-card"><div className="kpi-top"><span>Total penjualan</span><span className="kpi-icon sand"><Icon name="coin" /></span></div><strong>{shortIdr(sales)}</strong><div className="kpi-foot">Nilai dari <b>{transactions} transaksi</b> terfilter</div><div className="kpi-spark spark-one"><i /><i /><i /><i /><i /><i /><i /></div></article>
          <article className="kpi-card"><div className="kpi-top"><span>Total kuantitas</span><span className="kpi-icon sage"><Icon name="box" /></span></div><strong>{new Intl.NumberFormat('id-ID').format(quantity)} <small>unit</small></strong><div className="kpi-foot">Volume barang terdistribusi</div><div className="kpi-spark spark-two"><i /><i /><i /><i /><i /><i /><i /></div></article>
          <article className="kpi-card"><div className="kpi-top"><span>Total transaksi</span><span className="kpi-icon clay"><Icon name="chart" /></span></div><strong>{new Intl.NumberFormat('id-ID').format(transactions)}</strong><div className="kpi-foot">Periode <b>{period.toLowerCase()}</b></div><div className="kpi-spark spark-three"><i /><i /><i /><i /><i /><i /><i /></div></article>
        </section>

        <section className="charts-grid">
          <article className="panel cluster-panel" id="warehouse"><div className="panel-header"><div><h2>Klaster arus gudang</h2><p>Setiap gelembung mewakili satu gudang</p></div><span className="chart-badge">{points.length} gudang</span></div><div className="cluster-legend">{clusters.map((cluster) => <span key={cluster.name}><i style={{ background: clusterColors[cluster.name] }} />{cluster.name}<b>{cluster.members.length}</b></span>)}</div><div className="bubble-chart"><svg viewBox="0 0 640 330" role="img" aria-label="Klaster gudang menurut jumlah barang masuk dan keluar"><text className="bubble-axis-title" x="320" y="323" textAnchor="middle">SUM OF QTY_MASUK</text><text className="bubble-axis-title" x="17" y="155" textAnchor="middle" transform="rotate(-90 17 155)">SUM OF QTY_KELUAR</text>{clusters.map((cluster) => <g key={cluster.name} className="cluster-cloud"><ellipse cx={cluster.x} cy={cluster.y} rx={cluster.rx} ry={cluster.ry} fill={clusterColors[cluster.name]} fillOpacity=".14" stroke={clusterColors[cluster.name]} strokeOpacity=".42" strokeWidth="1.5" /><text className="cluster-label" x={cluster.x} y={cluster.y - (cluster.members.length > 1 ? 84 : 66)} textAnchor="middle" fill={clusterColors[cluster.name]}>{cluster.name}</text></g>)}{points.map((point) => <g key={point.warehouse} className="warehouse-bubble" role="img" aria-label={`${point.warehouse}, klaster ${point.cluster}, ${point.qtyIn.toLocaleString('id-ID')} masuk, ${point.qtyOut.toLocaleString('id-ID')} keluar`}><title>{`${point.warehouse} · ${point.cluster} · masuk ${point.qtyIn.toLocaleString('id-ID')} · keluar ${point.qtyOut.toLocaleString('id-ID')}`}</title><circle cx={point.x} cy={point.y} r="18" fill={clusterColors[point.cluster]} fillOpacity=".84" stroke="#fffefa" strokeWidth="2.5" /><text className="warehouse-name" x={point.x} y={point.y + 34} textAnchor="middle">{point.warehouse}</text></g>)}</svg></div><div className="bubble-caption"><span>Gelembung berwarna menandai kelompok throughput. Area klaster dapat beririsan.</span></div></article>

          <article className="panel movement-panel"><div className="panel-header"><div><h2>Pergerakan barang</h2><p>Komposisi transaksi masuk dan keluar</p></div><button className="more-button" aria-label="Filter pergerakan" onClick={() => setMovement(movement === 'Inbound' ? 'Semua pergerakan' : 'Inbound')}>···</button></div><div className="donut-area"><svg viewBox="0 0 120 120" role="img" aria-label={`${Math.round(inboundPct)} persen barang masuk`}><circle cx="60" cy="60" r="42" fill="none" stroke="#ece8df" strokeWidth="13"/><circle cx="60" cy="60" r="42" fill="none" stroke={colors[1]} strokeWidth="13" strokeDasharray={`${circumference * inboundPct / 100} ${circumference}`} strokeLinecap="round" transform="rotate(-90 60 60)"/><circle cx="60" cy="60" r="42" fill="none" stroke={colors[0]} strokeWidth="13" strokeDasharray={`${circumference * (100 - inboundPct) / 100} ${circumference}`} strokeDashoffset={`${-circumference * inboundPct / 100}`} transform="rotate(-90 60 60)" strokeLinecap="round"/><text x="60" y="57" textAnchor="middle" className="donut-number">{rows.length}</text><text x="60" y="72" textAnchor="middle" className="donut-caption">transaksi</text></svg></div><div className="movement-legend">{movements.map((item, i) => <button key={item.name} className={movement === item.name ? 'selected' : ''} onClick={() => setMovement(movement === item.name ? 'Semua pergerakan' : item.name)}><span className="movement-key" style={{ background: colors[i === 0 ? 1 : 0] }} /><span>{item.name === 'Inbound' ? 'Barang masuk' : 'Barang keluar'}</span><b>{item.value}</b></button>)}</div></article>

          <article className="panel suppliers-panel" id="suppliers"><div className="panel-header"><div><h2>Penjualan per pemasok</h2><p>Pemasok · klik batang untuk memfilter</p></div><span className="chart-unit">IDR</span></div><div className="supplier-list">{supplierTotals.map((item, i) => <button key={item.name} className={`supplier-row ${supplier === item.name ? 'selected' : ''}`} onClick={() => setSupplier(supplier === item.name ? '' : item.name)}><span className="supplier-name">{item.name}</span><span className="bar-track"><i style={{ width: `${item.value / maxSupplier * 100}%`, background: colors[i] }} /></span><b>{shortIdr(item.value)}</b></button>)}</div><div className="supplier-note"><span className="note-mark">i</span> Klik pemasok untuk memperbarui seluruh dashboard.</div></article>

          <article className="panel products-panel"><div className="panel-header"><div><h2>Produk terdistribusi</h2><p>Total kuantitas per kategori</p></div><span className="chart-unit">UNIT</span></div><div className="product-list">{productTotals.map((item, i) => <div className="product-row" key={item.name}><div className="product-label"><span>{item.name}</span><b>{new Intl.NumberFormat('id-ID').format(item.value)}</b></div><div className="product-track"><i style={{ width: `${item.value / maxProduct * 100}%`, background: colors[i % colors.length] }} /></div></div>)}</div></article>
        </section>

        <section className="table-panel panel"><div className="panel-header table-header"><div><h2>Transaksi terbaru</h2><p>Rincian mengikuti semua filter aktif</p></div><span className="table-count">{rows.length} transaksi</span></div><div className="table-scroll"><table><thead><tr><th>ID transaksi</th><th>Pemasok</th><th>Produk</th><th>Wilayah</th><th>Pergerakan</th><th>Penjualan</th></tr></thead><tbody>{rows.length ? pageRows.map((r) => <tr key={r.id}><td className="transaction-id">{r.id}</td><td>{r.supplier}</td><td>{r.product}</td><td>{r.region}</td><td><span className={`movement-pill ${r.movement.toLowerCase()}`}>{r.movement === 'Inbound' ? 'Masuk' : 'Keluar'}</span></td><td className="money-cell">{idr(r.sales)}</td></tr>) : <tr><td colSpan={6} className="empty-row">Tidak ada transaksi sesuai filter. <button onClick={reset}>Reset filter</button></td></tr>}</tbody></table></div><div className="pagination"><span>Menampilkan {rows.length ? currentPage * pageSize + 1 : 0}–{Math.min((currentPage + 1) * pageSize, rows.length)} dari {rows.length} transaksi</span><div><button onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={currentPage === 0}>Sebelumnya</button><span>Halaman {currentPage + 1} / {totalPages}</span><button onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))} disabled={currentPage >= totalPages - 1}>Berikutnya</button></div></div></section>
        <footer className="page-footer"><span>Supply Chain Analytics <i>·</i> Data demonstrasi, bukan data operasional.</span><span>Periode data: Jan–Jun</span></footer>
      </div>
  </main>
}

export default App
