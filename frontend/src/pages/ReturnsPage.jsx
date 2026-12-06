import { useCallback, useEffect, useMemo, useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import Alert from '../components/Alert.jsx'
import Modal from '../components/Modal.jsx'
import DueBadge from '../components/DueBadge.jsx'
import Pagination from '../components/Pagination.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { useToast } from '../components/Toast.jsx'
import { IconArrowIn, IconRefresh } from '../components/Icons.jsx'
import { loanApi } from '../lib/api.js'
import { usePagination } from '../lib/hooks.js'
import { formatDate, formatRupiah, todayISO } from '../lib/format.js'

function lateDaysBetween(dueDate, returnDate) {
  if (!dueDate || !returnDate) return 0
  const due = new Date(`${dueDate}T00:00:00`)
  const back = new Date(`${returnDate}T00:00:00`)
  if (Number.isNaN(due.getTime()) || Number.isNaN(back.getTime())) return 0
  const diff = Math.round((back - due) / (1000 * 60 * 60 * 24))
  return diff > 0 ? diff : 0
}

export default function ReturnsPage() {
  const toast = useToast()
  const [activeLoans, setActiveLoans] = useState([])
  const [keyword, setKeyword] = useState('')
  const [selected, setSelected] = useState(null)
  const [returnDate, setReturnDate] = useState(todayISO())
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [loadError, setLoadError] = useState('')

  const loadActive = useCallback(async () => {
    try {
      const data = await loanApi.list(true)
      setActiveLoans(data)
      setLoadError('')
    } catch (e) {
      setLoadError(e.message)
    }
  }, [])

  useEffect(() => {
    loadActive()
  }, [loadActive])

  const filtered = useMemo(() => {
    const needle = keyword.trim().toLowerCase()
    if (!needle) return activeLoans
    return activeLoans.filter((loan) => [
      loan.id,
      loan.memberId,
      loan.memberName,
      loan.bookId,
      loan.bookTitle,
    ].filter(Boolean).some((val) => val.toLowerCase().includes(needle)))
  }, [activeLoans, keyword])

  const pager = usePagination(filtered, 12, keyword)

  const openReturnModal = (loan) => {
    setSelected(loan)
    setReturnDate(todayISO())
    setFormError('')
  }

  const closeModal = () => {
    setSelected(null)
    setFormError('')
  }

  const handleRenew = async (loan) => {
    try {
      const renewed = await loanApi.renew(loan.id)
      toast.success(
        `Peminjaman ${renewed.id} diperpanjang sampai ${formatDate(renewed.dueDate)} (perpanjangan ke-${renewed.renewalCount}).`,
        'Peminjaman Diperpanjang',
      )
      await loadActive()
    } catch (e) {
      toast.error(e.message, 'Perpanjangan Gagal')
    }
  }

  const previewLateDays = selected ? lateDaysBetween(selected.dueDate, returnDate) : 0
  const previewFine = selected ? previewLateDays * selected.fineRatePerDay : 0

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!selected) return
    setFormError('')
    setSubmitting(true)
    try {
      const loan = await loanApi.giveBack(selected.id, returnDate || null)
      toast.success(
        `Pengembalian ${loan.id} dicatat (${loan.lateDays} hari terlambat, denda ${formatRupiah(loan.fine)}). Stok "${loan.bookTitle}" diperbarui.`,
        'Buku Dikembalikan',
      )
      closeModal()
      await loadActive()
    } catch (e) {
      setFormError(e.message)
      toast.error(e.message, 'Pengembalian Gagal')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Transaksi Pengembalian"
        description="Mencatat pengembalian buku langsung dari daftar peminjaman aktif, menghitung keterlambatan dan denda otomatis, serta memperbarui stok buku."
      />

      <Alert type="error">{loadError}</Alert>

      <section className="card">
        <div className="card__header card__header--stack">
          <div className="card__heading">
            <h2 className="card__title">Daftar Buku Belum Dikembalikan</h2>
            <span className="card__meta">{filtered.length} dari {activeLoans.length} transaksi aktif</span>
          </div>
          <div className="toolbar">
            <input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="Cari ID transaksi, anggota, atau buku…"
              aria-label="Cari peminjaman aktif"
            />
            {keyword ? (
              <button
                type="button"
                className="btn btn--ghost btn--icon btn--sm"
                onClick={() => setKeyword('')}
                aria-label="Reset pencarian"
                title="Reset"
              >
                <IconRefresh size={15} />
              </button>
            ) : null}
          </div>
        </div>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>ID Transaksi</th>
                <th>Anggota</th>
                <th>Kategori</th>
                <th>Buku</th>
                <th>Tanggal Pinjam</th>
                <th>Jatuh Tempo</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {pager.pageItems.map((loan) => {
                return (
                  <tr key={loan.id}>
                    <td className="mono">{loan.id}</td>
                    <td>{loan.memberName}</td>
                    <td>{loan.memberCategory}</td>
                    <td>
                      {loan.bookTitle}
                      <div className="muted mono" style={{ fontSize: '11.5px' }}>{loan.bookId}</div>
                    </td>
                    <td className="nowrap">{formatDate(loan.loanDate)}</td>
                    <td className="nowrap">
                      {formatDate(loan.dueDate)}
                      <div style={{ marginTop: 4 }}><DueBadge loan={loan} /></div>
                    </td>
                    <td>
                      <div className="cell-actions">
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => openReturnModal(loan)}
                        >
                          <IconArrowIn size={14} />
                          Kembalikan
                        </button>
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => handleRenew(loan)}
                          disabled={!loan.renewable}
                          title={loan.renewable
                            ? 'Perpanjang satu durasi pinjam'
                            : 'Tidak dapat diperpanjang (terlambat atau batas perpanjangan tercapai)'}
                        >
                          Perpanjang
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="7">
                    <EmptyState
                      title={activeLoans.length === 0
                        ? 'Semua buku sudah dikembalikan'
                        : 'Tidak ada peminjaman aktif yang cocok'}
                      hint={activeLoans.length === 0 ? 'Belum ada peminjaman yang berjalan.' : 'Ubah kata kunci pencarian.'}
                    />
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        <Pagination pager={pager} />
      </section>

      <Modal
        open={Boolean(selected)}
        onClose={closeModal}
        title={selected ? `Pengembalian: ${selected.id}` : 'Pengembalian Buku'}
        subtitle={selected ? `${selected.memberName} — ${selected.bookTitle}` : ''}
        closeDisabled={submitting}
      >
        <Alert type="error">{formError}</Alert>
        {selected ? (
          <form onSubmit={handleSubmit}>
            <div className="form-grid form-grid--modal">
              <div className="field">
                <label htmlFor="return-member">Peminjam</label>
                <input
                  id="return-member"
                  value={`${selected.memberName} (${selected.memberCategory})`}
                  readOnly
                  disabled
                />
              </div>
              <div className="field">
                <label htmlFor="return-book">Buku</label>
                <input
                  id="return-book"
                  value={`${selected.bookTitle} (${selected.bookId})`}
                  readOnly
                  disabled
                />
              </div>
              <div className="field">
                <label htmlFor="return-due">Jatuh Tempo</label>
                <input
                  id="return-due"
                  value={formatDate(selected.dueDate)}
                  readOnly
                  disabled
                />
              </div>
              <div className="field">
                <label htmlFor="return-date">Tanggal Pengembalian</label>
                <input
                  id="return-date"
                  type="date"
                  value={returnDate}
                  onChange={(event) => setReturnDate(event.target.value)}
                  required
                />
              </div>
              <div className="field" style={{ gridColumn: '1 / -1' }}>
                <label htmlFor="return-fine">Perkiraan Denda</label>
                <input
                  id="return-fine"
                  value={`${formatRupiah(previewFine)} (${previewLateDays} hari terlambat)`}
                  readOnly
                  disabled
                />
                <span className="field__hint">
                  Tarif {selected.memberCategory}: {formatRupiah(selected.fineRatePerDay)} per hari keterlambatan.
                </span>
              </div>
            </div>
            <div className="modal__actions">
              <button type="button" className="btn btn--ghost" onClick={closeModal} disabled={submitting}>
                Batal
              </button>
              <button type="submit" className="btn btn--primary" disabled={submitting}>
                {submitting ? 'Memproses…' : 'Catat Pengembalian'}
              </button>
            </div>
          </form>
        ) : null}
      </Modal>
    </>
  )
}
