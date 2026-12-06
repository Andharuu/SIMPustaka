import { useCallback, useEffect, useMemo, useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import Alert from '../components/Alert.jsx'
import DueBadge from '../components/DueBadge.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Modal from '../components/Modal.jsx'
import Pagination from '../components/Pagination.jsx'
import Select from '../components/Select.jsx'
import { SkeletonRows } from '../components/Skeleton.jsx'
import { useToast } from '../components/Toast.jsx'
import { IconArrowOut, IconPlus } from '../components/Icons.jsx'
import { bookApi, loanApi, memberApi } from '../lib/api.js'
import { formatDate, formatRupiah, todayISO } from '../lib/format.js'
import { usePagination } from '../lib/hooks.js'

const EMPTY_FORM = () => ({ memberId: '', bookId: '', loanDate: todayISO() })

export default function LoansPage() {
  const toast = useToast()
  const [members, setMembers] = useState([])
  const [books, setBooks] = useState([])
  const [activeLoans, setActiveLoans] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const loadAll = useCallback(async () => {
    try {
      const [memberData, bookData, loanData] = await Promise.all([
        memberApi.list(),
        bookApi.list(),
        loanApi.list(true),
      ])
      setMembers(memberData)
      setBooks(bookData)
      setActiveLoans(loanData)
      setError('')
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  const pager = usePagination(activeLoans, 12)

  const selectedMember = useMemo(
    () => members.find((member) => member.id === form.memberId),
    [members, form.memberId],
  )

  const memberOptions = useMemo(() => members.map((member) => ({
    value: member.id,
    label: member.name,
    hint: `${member.categoryLabel} · ${member.activeLoanCount}/${member.loanQuota} dipinjam`,
    meta: member.id,
  })), [members])

  const bookOptions = useMemo(() => books
    .filter((book) => book.available)
    .map((book) => ({
      value: book.id,
      label: book.title,
      hint: book.author,
      meta: `tersedia ${book.availableCopies}/${book.totalCopies}`,
    })), [books])

  const predictedDueDate = useMemo(() => {
    if (!selectedMember || !form.loanDate) return null
    const base = new Date(`${form.loanDate}T00:00:00`)
    if (Number.isNaN(base.getTime())) return null
    base.setDate(base.getDate() + selectedMember.loanPeriodDays)
    // Format tanggal lokal (bukan toISOString/UTC) agar tidak bergeser satu hari.
    const year = base.getFullYear()
    const month = String(base.getMonth() + 1).padStart(2, '0')
    const day = String(base.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }, [selectedMember, form.loanDate])

  const openModal = () => {
    setForm(EMPTY_FORM())
    setFormError('')
    setModalOpen(true)
  }

  const closeModal = () => {
    if (submitting) return
    setModalOpen(false)
    setFormError('')
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const canSubmit = Boolean(form.memberId && form.bookId && form.loanDate) && !submitting

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!canSubmit) return
    setFormError('')
    setSubmitting(true)
    try {
      const loan = await loanApi.borrow({
        memberId: form.memberId,
        bookId: form.bookId,
        loanDate: form.loanDate || null,
      })
      toast.success(
        `Peminjaman ${loan.id} dicatat. Jatuh tempo ${formatDate(loan.dueDate)} (${loan.loanPeriodDays} hari · ${loan.memberCategory}).`,
        'Peminjaman Berhasil',
      )
      setModalOpen(false)
      await loadAll()
    } catch (e) {
      setFormError(e.message)
      toast.error(e.message, 'Peminjaman Gagal')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Transaksi Peminjaman"
        description="Mencatat peminjaman buku dengan validasi identitas anggota, ketersediaan stok, dan batas kuota berdasarkan kategori anggota."
        actions={(
          <button type="button" className="btn btn--primary" onClick={openModal}>
            <IconPlus size={16} />
            Tambah Peminjaman
          </button>
        )}
      />

      <Alert type="error">{error}</Alert>

      <section className="card">
        <div className="card__header">
          <div className="card__heading">
            <h2 className="card__title">Peminjaman Aktif</h2>
            <span className="card__meta">{activeLoans.length} transaksi berjalan</span>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>ID Transaksi</th>
                <th>Anggota</th>
                <th>Buku</th>
                <th>Tanggal Pinjam</th>
                <th>Jatuh Tempo</th>
              </tr>
            </thead>
            <tbody>
              {loading ? <SkeletonRows columns={5} rows={5} /> : null}
              {pager.pageItems.map((loan) => (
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
                  <td className="nowrap">{formatDate(loan.loanDate)}</td>
                  <td className="nowrap">
                    <div>{formatDate(loan.dueDate)}</div>
                    <div className="cell-badge"><DueBadge loan={loan} /></div>
                  </td>
                </tr>
              ))}
              {!loading && activeLoans.length === 0 ? (
                <tr>
                  <td colSpan="5">
                    <EmptyState
                      Icon={IconArrowOut}
                      title="Belum ada peminjaman aktif"
                      hint="Tekan “Tambah Peminjaman” untuk mencatat peminjaman baru."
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
        open={modalOpen}
        onClose={closeModal}
        title="Tambah Peminjaman"
        subtitle="Pilih anggota dan buku. Jatuh tempo ditentukan otomatis dari kategori anggota."
        size="md"
        closeDisabled={submitting}
      >
        <Alert type="error">{formError}</Alert>
        <form onSubmit={handleSubmit}>
          <div className="form-grid form-grid--modal form-grid--single">
            <div className="field">
              <label htmlFor="loan-member">Anggota Peminjam <span className="req" aria-hidden="true">*</span></label>
              <Select
                id="loan-member"
                value={form.memberId}
                onChange={(value) => setForm((current) => ({ ...current, memberId: value }))}
                options={memberOptions}
                placeholder="Pilih anggota…"
                searchable
                searchPlaceholder="Cari nama atau ID anggota…"
                ariaLabel="Anggota peminjam"
                emptyText="Anggota tidak ditemukan"
              />
              <span className="field__hint">
                {selectedMember
                  ? `Sisa kuota ${selectedMember.remainingQuota} buku · durasi ${selectedMember.loanPeriodDays} hari · denda ${formatRupiah(selectedMember.fineRatePerDay)}/hari`
                  : 'Kuota, durasi, dan denda tampil setelah anggota dipilih.'}
              </span>
            </div>

            <div className="field">
              <label htmlFor="loan-book">Buku yang Dipinjam <span className="req" aria-hidden="true">*</span></label>
              <Select
                id="loan-book"
                value={form.bookId}
                onChange={(value) => setForm((current) => ({ ...current, bookId: value }))}
                options={bookOptions}
                placeholder="Pilih buku…"
                searchable
                searchPlaceholder="Cari judul, penulis, atau ID buku…"
                ariaLabel="Buku yang dipinjam"
                emptyText="Tidak ada buku tersedia"
              />
              <span className="field__hint">{bookOptions.length} judul tersedia untuk dipinjam.</span>
            </div>

            <div className="form-grid form-grid--pair">
              <div className="field">
                <label htmlFor="loan-date">Tanggal Peminjaman <span className="req" aria-hidden="true">*</span></label>
                <input
                  id="loan-date"
                  name="loanDate"
                  type="date"
                  value={form.loanDate}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="loan-due">Jatuh Tempo</label>
                <input
                  id="loan-due"
                  value={predictedDueDate ? formatDate(predictedDueDate) : '—'}
                  readOnly
                  disabled
                />
              </div>
            </div>
          </div>

          <div className="modal__actions">
            {!canSubmit && !submitting ? (
              <span className="modal__hint" role="status">
                {`Lengkapi: ${[!form.memberId && 'anggota', !form.bookId && 'buku', !form.loanDate && 'tanggal'].filter(Boolean).join(', ')}.`}
              </span>
            ) : null}
            <button type="button" className="btn btn--ghost" onClick={closeModal} disabled={submitting}>
              Batal
            </button>
            <button type="submit" className="btn btn--primary" disabled={!canSubmit}>
              {submitting ? 'Memproses…' : 'Catat Peminjaman'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  )
}
