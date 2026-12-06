import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import Pagination from '../components/Pagination.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Alert from '../components/Alert.jsx'
import BookCard from '../components/BookCard.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import Modal from '../components/Modal.jsx'
import SortHeader from '../components/SortHeader.jsx'
import ViewToggle from '../components/ViewToggle.jsx'
import Select from '../components/Select.jsx'
import { SkeletonRows } from '../components/Skeleton.jsx'
import { useToast } from '../components/Toast.jsx'
import { IconEdit, IconPlus, IconRefresh, IconSearch, IconTrash } from '../components/Icons.jsx'
import { bookApi } from '../lib/api.js'
import { buildCategoryOptions } from '../lib/categories.js'
import { useSortable } from '../lib/sort.js'
import { usePagination } from '../lib/hooks.js'

const EMPTY_FORM = { id: '', title: '', author: '', category: '', totalCopies: '1' }

// Definisi kolom sekaligus aksesor untuk pengurutan.
const COLUMNS = [
  { key: 'id', get: (book) => book.id, type: 'text' },
  { key: 'title', get: (book) => book.title, type: 'text' },
  { key: 'author', get: (book) => book.author, type: 'text' },
  { key: 'category', get: (book) => book.category, type: 'text' },
  { key: 'stock', get: (book) => book.availableCopies, type: 'number' },
  { key: 'available', get: (book) => (book.available ? 1 : 0), type: 'number' },
]

const SORT_OPTIONS = [
  { value: 'title', label: 'Judul (A–Z)' },
  { value: 'author', label: 'Penulis (A–Z)' },
  { value: 'category', label: 'Kategori (A–Z)' },
  { value: 'stock', label: 'Tersedia terbanyak' },
  { value: 'id', label: 'ID buku' },
]

const VIEW_STORAGE_KEY = 'simpustaka.books.view'

export default function BooksPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const toast = useToast()

  const [books, setBooks] = useState([])
  const [keyword, setKeyword] = useState('')
  const [form, setForm] = useState(EMPTY_FORM)
  const [editing, setEditing] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const [loadError, setLoadError] = useState('')
  const [loading, setLoading] = useState(false)
  const [view, setView] = useState(() => localStorage.getItem(VIEW_STORAGE_KEY) || 'table')

  const loadBooks = useCallback(async (search = '') => {
    setLoading(true)
    try {
      const data = await bookApi.list(search)
      setBooks(data)
      setLoadError('')
    } catch (e) {
      setLoadError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  // Kata kunci dari kotak pencarian global (?q=) langsung dipakai.
  useEffect(() => {
    const fromUrl = searchParams.get('q') || ''
    setKeyword(fromUrl)
    loadBooks(fromUrl)
  }, [searchParams, loadBooks])

  const { sorted, sort, toggle } = useSortable(books, COLUMNS, 'id', 'asc')

  const pager = usePagination(sorted, 12, `${keyword}|${view}`)

  const categoryOptions = useMemo(() => buildCategoryOptions(form.category), [form.category])

  const changeView = (next) => {
    setView(next)
    localStorage.setItem(VIEW_STORAGE_KEY, next)
  }

  const closeModal = () => {
    setModalOpen(false)
    setForm(EMPTY_FORM)
    setEditing(null)
    setFormError('')
  }

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setFormError('')
    setModalOpen(true)
  }

  const handleEdit = (book) => {
    setEditing(book.id)
    setForm({
      id: book.id,
      title: book.title,
      author: book.author,
      category: book.category,
      totalCopies: String(book.totalCopies),
    })
    setFormError('')
    setModalOpen(true)
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')

    if (!form.category.trim()) {
      setFormError('Kategori bidang ilmu wajib dipilih.')
      return
    }

    const payload = {
      id: form.id.trim(),
      title: form.title.trim(),
      author: form.author.trim(),
      category: form.category.trim(),
      totalCopies: Number(form.totalCopies),
    }

    setSubmitting(true)
    try {
      if (editing) {
        await bookApi.update(editing, payload)
        toast.success(`Data buku "${payload.title}" berhasil diperbarui.`, 'Buku Diperbarui')
        closeModal()
        await loadBooks(keyword)
      } else {
        await bookApi.create(payload)
        toast.success(`Buku "${payload.title}" berhasil ditambahkan ke koleksi.`, 'Buku Ditambahkan')
        closeModal()
        setKeyword('')
        if (searchParams.has('q')) {
          setSearchParams({}, { replace: true })
        } else {
          await loadBooks('')
        }
      }
    } catch (e) {
      setFormError(e.message)
      toast.error(e.message)
    } finally {
      setSubmitting(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await bookApi.remove(deleteTarget.id)
      toast.success(`Buku "${deleteTarget.title}" (${deleteTarget.id}) telah dihapus.`, 'Buku Dihapus')
      if (editing === deleteTarget.id) closeModal()
      setDeleteTarget(null)
      await loadBooks(keyword)
    } catch (e) {
      setDeleteTarget(null)
      toast.error(e.message, 'Tidak Dapat Menghapus')
    } finally {
      setDeleting(false)
    }
  }

  const handleSearch = (event) => {
    event.preventDefault()
    loadBooks(keyword.trim())
  }

  const handleReset = () => {
    setKeyword('')
    if (searchParams.has('q')) {
      setSearchParams({}, { replace: true })
    } else {
      loadBooks('')
    }
  }

  const summary = useMemo(() => {
    const tersedia = sorted.filter((book) => book.available).length
    return { total: sorted.length, tersedia, habis: sorted.length - tersedia }
  }, [sorted])

  return (
    <>
      <PageHeader
        title="Pengelolaan Data Buku"
        description="Menambahkan, menampilkan, mengubah, dan menghapus data buku beserta informasi stok dan ketersediaannya."
        actions={(
          <button type="button" className="btn btn--primary" onClick={openCreate}>
            <IconPlus size={15} />
            Tambah Buku
          </button>
        )}
      />

      <Alert type="error">{loadError}</Alert>

      <section className="card">
        <div className="card__header card__header--stack">
          <div className="card__heading">
            <h2 className="card__title">Daftar Koleksi Buku</h2>
            <span className="card__meta">
              {summary.total} judul · {summary.tersedia} tersedia · {summary.habis} habis
            </span>
          </div>

          <div className="toolbar toolbar--wrap">
            <form className="toolbar" onSubmit={handleSearch}>
              <input
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="Cari judul, ID, penulis, atau kategori…"
                aria-label="Pencarian buku"
              />
              <button
                type="submit"
                className="btn btn--ghost btn--icon btn--sm"
                aria-label="Cari buku"
                title="Cari"
              >
                <IconSearch size={15} />
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--icon btn--sm"
                onClick={handleReset}
                aria-label="Reset pencarian"
                title="Reset"
              >
                <IconRefresh size={15} />
              </button>
            </form>
            <ViewToggle value={view} onChange={changeView} />
          </div>
        </div>

        {view === 'table' ? (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <SortHeader label="ID" sortKey="id" sort={sort} onToggle={toggle} />
                  <SortHeader label="Judul" sortKey="title" sort={sort} onToggle={toggle} />
                  <SortHeader label="Penulis" sortKey="author" sort={sort} onToggle={toggle} />
                  <SortHeader label="Kategori" sortKey="category" sort={sort} onToggle={toggle} />
                  <SortHeader label="Tersedia / Total" sortKey="stock" sort={sort} onToggle={toggle} />
                  <SortHeader label="Ketersediaan" sortKey="available" sort={sort} onToggle={toggle} />
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {pager.pageItems.map((book) => (
                  <tr key={book.id}>
                    <td className="mono">{book.id}</td>
                    <td>{book.title}</td>
                    <td>{book.author}</td>
                    <td><span className="chip">{book.category}</span></td>
                    <td>{book.availableCopies} / {book.totalCopies}</td>
                    <td>
                      <span className={`badge ${book.available ? 'badge--success' : 'badge--danger'}`}>
                        {book.available ? 'Tersedia' : 'Habis'}
                      </span>
                    </td>
                    <td>
                      <div className="cell-actions">
                        <button
                          type="button"
                          className="btn btn--ghost btn--icon btn--sm"
                          onClick={() => handleEdit(book)}
                          aria-label={`Ubah buku ${book.title}`}
                          title="Ubah"
                        >
                          <IconEdit size={15} />
                        </button>
                        <button
                          type="button"
                          className="btn btn--danger btn--icon btn--sm"
                          onClick={() => setDeleteTarget(book)}
                          aria-label={`Hapus buku ${book.title}`}
                          title="Hapus"
                        >
                          <IconTrash size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {loading && books.length === 0 ? <SkeletonRows columns={7} rows={4} /> : null}
                {books.length === 0 && !loading ? (
                  <tr><td colSpan="7"><EmptyState title="Belum ada buku yang cocok" hint="Ubah kata kunci pencarian atau tambahkan buku baru." /></td></tr>
                ) : null}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card__body">
            <div className="gallery-bar">
              <span className="muted">Urutkan galeri:</span>
              <Select
                value={sort.key}
                onChange={toggle}
                options={SORT_OPTIONS}
                ariaLabel="Urutkan galeri buku"
              />
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => toggle(sort.key)}
              >
                {sort.dir === 'asc' ? 'Naik ↑' : 'Turun ↓'}
              </button>
            </div>

            <div className="book-grid">
              {pager.pageItems.map((book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  onEdit={handleEdit}
                  onDelete={setDeleteTarget}
                />
              ))}
            </div>

            {sorted.length === 0 && !loading ? (
              <EmptyState title="Belum ada buku yang cocok" hint="Ubah kata kunci pencarian atau tambahkan buku baru." />
            ) : null}
          </div>
        )}
        <Pagination pager={pager} />
      </section>

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? `Ubah Buku: ${editing}` : 'Tambah Buku Baru'}
        subtitle={editing
          ? 'Perbarui detail informasi atau jumlah stok eksemplar buku.'
          : 'Lengkapi data buku baru untuk ditambahkan ke katalog perpustakaan.'}
        closeDisabled={submitting}
      >
        <Alert type="error">{formError}</Alert>
        <form onSubmit={handleSubmit}>
          <div className="form-grid form-grid--modal">
            <div className="field">
              <label htmlFor="book-id">ID Buku</label>
              <input
                id="book-id"
                name="id"
                value={form.id}
                onChange={handleChange}
                placeholder="B-101"
                disabled={Boolean(editing)}
                required
              />
              <span className="field__hint">ID tidak dapat diubah nanti.</span>
            </div>
            <div className="field">
              <label htmlFor="book-title">Judul</label>
              <input
                id="book-title"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Struktur Data"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="book-author">Penulis</label>
              <input
                id="book-author"
                name="author"
                value={form.author}
                onChange={handleChange}
                placeholder="Rosa A. S."
                required
              />
            </div>
            <div className="field">
              <label htmlFor="book-category">Kategori Bidang Ilmu</label>
              <Select
                id="book-category"
                value={form.category}
                onChange={(value) => setForm((current) => ({ ...current, category: value }))}
                options={categoryOptions}
                placeholder="Pilih kategori bidang ilmu…"
                ariaLabel="Kategori bidang ilmu"
              />
            </div>
            <div className="field">
              <label htmlFor="book-copies">Total Eksemplar</label>
              <input
                id="book-copies"
                name="totalCopies"
                type="number"
                min="0"
                value={form.totalCopies}
                onChange={handleChange}
                required
              />
              <span className="field__hint">
                {editing
                  ? 'Eksemplar yang sedang dipinjam tetap dihitung; total tidak boleh lebih kecil dari itu.'
                  : 'Semua eksemplar baru tersedia di rak.'}
              </span>
            </div>
          </div>
          <div className="modal__actions">
            <button type="button" className="btn btn--ghost" onClick={closeModal} disabled={submitting}>
              Batal
            </button>
            <button type="submit" className="btn btn--primary" disabled={submitting}>
              {submitting ? 'Menyimpan…' : (editing ? 'Simpan Perubahan' : 'Tambah Buku')}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Data Buku?"
        message={deleteTarget
          ? `Anda akan menghapus buku "${deleteTarget.title}" (${deleteTarget.id}) dari daftar koleksi.`
          : ''}
        confirmLabel="Ya, Hapus Buku"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  )
}
