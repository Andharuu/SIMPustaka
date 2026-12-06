import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { todayISO } from '../lib/format.js'

const DAYS = 14
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

function isoMinusDays(iso, days) {
  const date = new Date(`${iso}T00:00:00`)
  date.setDate(date.getDate() - days)
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Jumlah peminjaman per hari selama DAYS hari terakhir (hari tanpa transaksi tetap muncul bernilai 0). */
function buildDailySeries(loans) {
  const today = todayISO()
  const counts = new Map()
  loans.forEach((loan) => counts.set(loan.loanDate, (counts.get(loan.loanDate) || 0) + 1))
  return Array.from({ length: DAYS }, (_, index) => {
    const iso = isoMinusDays(today, DAYS - 1 - index)
    const day = Number(iso.slice(8))
    const month = MONTHS[Number(iso.slice(5, 7)) - 1]
    // Hari pertama rentang dan tanggal 1 diberi nama bulan agar pergantian bulan jelas.
    const label = index === 0 || day === 1 ? `${day} ${month}` : String(day)
    return { iso, label, full: `${day} ${month}`, total: counts.get(iso) || 0 }
  })
}

/** Lima kategori dengan eksemplar terbanyak, dipecah tersedia dan dipinjam. */
function buildCategorySeries(books) {
  const map = new Map()
  books.forEach((book) => {
    const row = map.get(book.category) || { category: book.category, available: 0, borrowed: 0 }
    row.available += book.availableCopies
    row.borrowed += book.totalCopies - book.availableCopies
    map.set(book.category, row)
  })
  return [...map.values()]
    .sort((a, b) => (b.available + b.borrowed) - (a.available + a.borrowed))
    .slice(0, 5)
}

const AXIS = { fontSize: 12, fill: 'var(--text-3)' }
/** Label sumbu kategori satu baris; Recharts bawaan membungkus teks panjang. */
function CategoryTick({ x, y, payload }) {
  const text = String(payload.value)
  const shown = text.length > 24 ? `${text.slice(0, 23)}…` : text
  return (
    <text x={x - 6} y={y} dy={4} textAnchor="end" fontSize={12} fill="var(--text-3)">
      <title>{text}</title>
      {shown}
    </text>
  )
}

const TOOLTIP = {
  contentStyle: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 8,
    fontSize: 12,
    color: 'var(--text)',
  },
  labelStyle: { color: 'var(--text-2)' },
  cursor: { fill: 'var(--accent-soft)' },
}

export default function DashboardCharts({ loans, books }) {
  const daily = useMemo(() => buildDailySeries(loans), [loans])
  const categories = useMemo(() => buildCategorySeries(books), [books])
  const hasDaily = daily.some((row) => row.total > 0)

  return (
    <section className="charts">
      <div className="card chart-card">
        <div className="card__header">
          <h2 className="card__title">Peminjaman {DAYS} Hari Terakhir</h2>
        </div>
        <div className="chart-card__body">
          {hasDaily ? (
            <ResponsiveContainer width="100%" height={252}>
              <BarChart data={daily} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
                <CartesianGrid stroke="var(--border-strong)" strokeDasharray="3 4" vertical={false} />
                <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={false} interval={0} />
                <YAxis allowDecimals={false} tick={AXIS} tickLine={false} axisLine={false} />
                <Tooltip
                  {...TOOLTIP}
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.full ?? ''}
                  formatter={(value) => [value, 'Peminjaman']}
                />
                <Bar dataKey="total" fill="var(--chart-1)" radius={[4, 4, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="chart-card__empty">Belum ada peminjaman dalam {DAYS} hari terakhir.</p>
          )}
        </div>
      </div>

      <div className="card chart-card">
        <div className="card__header">
          <h2 className="card__title">Eksemplar per Kategori (5 Teratas)</h2>
        </div>
        <div className="chart-card__body">
          <ResponsiveContainer width="100%" height={252}>
            <BarChart data={categories} layout="vertical" margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
              <CartesianGrid stroke="var(--border-strong)" strokeDasharray="3 4" horizontal={false} />
              <XAxis type="number" allowDecimals={false} tickCount={5} tick={AXIS} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="category" width={170} tick={<CategoryTick />} tickLine={false} axisLine={false} />
              <Tooltip {...TOOLTIP} />
              <Bar dataKey="available" stackId="copies" name="Tersedia" fill="var(--chart-1)" maxBarSize={18} />
              <Bar dataKey="borrowed" stackId="copies" name="Dipinjam" fill="var(--chart-2)" radius={[0, 4, 4, 0]} maxBarSize={18} />
            </BarChart>
          </ResponsiveContainer>
          <div className="chart-legend">
            <span><i style={{ background: 'var(--chart-1)' }} />Tersedia</span>
            <span><i style={{ background: 'var(--chart-2)' }} />Dipinjam</span>
          </div>
        </div>
      </div>
    </section>
  )
}
