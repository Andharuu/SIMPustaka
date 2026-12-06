import { useCallback, useEffect, useMemo, useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import Alert from '../components/Alert.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import SortHeader from '../components/SortHeader.jsx'
import SegmentedControl from '../components/SegmentedControl.jsx'
import Pagination from '../components/Pagination.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { SkeletonRows } from '../components/Skeleton.jsx'
import { IconHistory, IconRefresh, IconSearch } from '../components/Icons.jsx'
import { loanApi } from '../lib/api.js'
import { formatDate, formatRupiah } from '../lib/format.js'
import { useSortable } from '../lib/sort.js'
import { usePagination } from '../lib/hooks.js'

/**
 * Keterlambatan sebuah transaksi. Yang sudah dikembalikan memakai nilai final
 * dari server; yang masih berjalan dihitung dari status `overdue` server sehingga
 * tanggal acuan sama dengan yang dipakai backend.
 */
function lateInfo(loan) {
  if (!loan.active) {
    return { days: loan.lateDays, fine: loan.fine, projected: false }
  }
  const days = loan.overdue ? Math.abs(loan.daysUntilDue) : 0
  return { days, fine: days * loan.fineRatePerDay, projected: days > 0 }
}

const COLUMNS = [
  { key: 'id', get: (loan) => loan.id, type: 'text' },
  { key: 'member', get: (loan) => loan.memberName, type: 'text' },
  { key: 'book', get: (loan) => loan.bookTitle, type: 'text' },
  { key: 'loanDate', get: (loan) => loan.loanDate, type: 'date' },
  { key: 'fine', get: (loan) => lateInfo(loan).fine, type: 'number' },
]

export default function HistoryPage() {
  const [loans, setLoans] = useState([])
  const [filter, setFilter] = useState('ALL')
  const [keyword, setKeyword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    try {
      const data = await loanApi.list()
      setLoans(data)
      setError('')
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const counts = useMemo(() => ({
    ALL: loans.length,
    ACTIVE: loans.filter((loan) => loan.active).length,
    RETURNED: loans.filter((loan) => !loan.active).length,
    LATE: loans.filter((loan) => loan.lateDays > 0 || loan.overdue).length,
  }), [loans])

  const filterOptions = useMemo(() => [
    { value: 'ALL', label: 'Semua', count: counts.ALL },
    { value: 'ACTIVE', label: 'Dipinjam', count: counts.ACTIVE },
    { value: 'RETURNED', label: 'Dikembalikan', count: counts.RETURNED },
    { value: 'LATE', label: 'Terlambat', count: counts.LATE },
  ], [counts])

  const filtered = useMemo(() => {
    const needle = keyword.trim().toLowerCase()
    return loans.filter((loan) => {
      if (filter === 'ACTIVE' && !loan.active) return false
      if (filter === 'RETURNED' && loan.active) return false
      if (filter === 'LATE' && !(loan.lateDays > 0 || loan.overdue)) return false
      if (!needle) return true
      return [loan.id, loan.memberId, loan.memberName, loan.bookId, loan.bookTitle]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(needle))
    })
  }, [loans, filter, keyword])

  const { sorted, sort, toggle } = useSortable(filtered, COLUMNS, 'loanDate', 'desc')
  const pager = usePagination(sorted, 15, `${filter}|${keyword}`)

  const totalFine = filtered.reduce((sum, loan) => sum + lateInfo(loan).fine, 0)
  const hasProjected = filtered.some((loan) => lateInfo(loan).projected)

  return (
    <>
      <PageHeader
        title="Riwayat Transaksi"
        description="Seluruh transaksi peminjaman dan pengembalian buku, lengkap dengan keterlambatan dan denda."
        actions={(
          <button type="button" className="btn btn--ghost btn--sm" onClick={load}>
            <IconRefresh size={15} />
            Muat Ulang
          </button>
        )}
      />

      <Alert type="error">{error}</Alert>

      <section className="card">
        <div className="card__header card__header--toolbar">
          <SegmentedControl
            options={filterOptions}
            value={filter}
            onChange={setFilter}
            layoutId="history-filter-thumb"
            ariaLabel="Filter transaksi"
          />
          <label className="input-icon">
            <IconSearch size={15} />
            <input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="Cari ID transaksi, anggota, atau buku…"
              aria-label="Penelusuran transaksi"
            />
          </label>
        </div>

        <div className="table-wrap">
          <table className="data data--history">
            <thead>
              <tr>
                <SortHeader label="Transaksi" sortKey="id" sort={sort} onToggle={toggle} />
                <SortHeader label="Anggota" sortKey="member" sort={sort} onToggle={toggle} />
                <SortHeader label="Buku" sortKey="book" sort={sort} onToggle={toggle} />
                <SortHeader label="Periode" sortKey="loanDate" sort={sort} onToggle={toggle} />
                <SortHeader label="Denda" sortKey="fine" sort={sort} onToggle={toggle} align="right" />
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? <SkeletonRows columns={7} rows={6} /> : null}
              {pager.pageItems.map((loan) => {
                const late = lateInfo(loan)
                return (
                  <tr key={loan.id}>
                    <td className="mono">{loan.id}</td>
                    <td>
                      <div className="cell-primary">{loan.memberName}</div>
                      <div className="cell-secondary">{loan.memberCategory} · {loan.memberId}</div>
                    </td>
                    <td>
                      <div className="cell-primary">{loan.bookTitle}</div>
                      <div className="cell-secondary mono-sub">{loan.bookId}</div>
                    </td>
                    <td className="nowrap">
                      <div className="cell-primary">{formatDate(loan.loanDate)}</div>
                      <div className="cell-secondary">Tempo {formatDate(loan.dueDate)}</div>
                    </td>
                    <td className="num nowrap" title={late.projected
                      ? 'Perkiraan denda berjalan; nilai final dihitung saat buku dikembalikan'
                      : undefined}
                    >
                      {late.fine > 0 ? (
                        <>
                          <div className={late.projected ? 'cell-fine cell-fine--projected' : 'cell-fine'}>
                            {late.projected ? '≈ ' : ''}{formatRupiah(late.fine)}
                          </div>
                          <div className="cell-secondary">{late.days} hari terlambat</div>
                        </>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    <td>
                      <StatusBadge status={loan.status} late={loan.active && loan.overdue} />
                      {loan.returnDate ? (
                        <div className="cell-secondary nowrap-inline">Kembali {formatDate(loan.returnDate)}</div>
                      ) : null}
                    </td>
                  </tr>
                )
              })}
              {!loading && filtered.length === 0 ? (
                <tr>
                  <td colSpan="7">
                    <EmptyState
                      Icon={IconHistory}
                      title="Tidak ada transaksi yang cocok"
                      hint="Ganti filter atau ubah kata kunci pencarian."
                    />
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <Pagination pager={pager} />

        <div className="card__footer card__footer--split">
          <span>Total denda pada daftar ini{hasProjected ? ' (termasuk perkiraan)' : ''}</span>
          <strong className="card__footer-value">{formatRupiah(totalFine)}</strong>
        </div>
      </section>
    </>
  )
}
