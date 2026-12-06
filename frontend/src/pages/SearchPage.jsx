import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import Alert from '../components/Alert.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { SkeletonRows } from '../components/Skeleton.jsx'
import { bookApi, memberApi } from '../lib/api.js'
import { formatRupiah } from '../lib/format.js'
import { closeSearch } from '../lib/searchNav.js'

const LIMIT = 20

/** Halaman hasil pencarian (FR-03). Kata kunci dibaca dari `?q=`, diisi oleh kotak pencarian di topbar. */
export default function SearchPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const q = (params.get('q') || '').trim()

  const [books, setBooks] = useState(null)
  const [members, setMembers] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!q) {
      setBooks(null)
      setMembers(null)
      setLoading(false)
      setError('')
      return undefined
    }

    let cancelled = false
    setLoading(true)
    // Tunda sebentar agar tidak mengirim satu permintaan per ketukan tombol.
    const timer = setTimeout(async () => {
      try {
        const [bookResult, memberResult] = await Promise.all([bookApi.list(q), memberApi.list(q)])
        if (!cancelled) {
          setBooks(bookResult)
          setMembers(memberResult)
          setError('')
        }
      } catch (e) {
        if (!cancelled) setError(e.message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }, 250)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [q])

  const showSkeleton = loading && !books

  return (
    <>
      <PageHeader
        title="Pencarian Data"
        description={q
          ? `Hasil untuk “${q}” pada data buku (judul, ID, penulis, kategori) dan anggota (ID, nama, NIM/NIP).`
          : 'Cari buku berdasarkan judul atau identitas buku, dan anggota berdasarkan identitas anggota.'}
        actions={(
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => closeSearch(navigate)}>
            Batal
            <kbd className="kbd">Esc</kbd>
          </button>
        )}
      />

      <Alert type="error">{error}</Alert>

      {!q ? (
        <section className="card">
          <EmptyState
            title="Mulai mengetik di kotak pencarian"
            hint="Hasil buku dan anggota muncul di sini. Tekan Esc untuk kembali ke halaman sebelumnya."
          />
        </section>
      ) : (
        <div className="split">
          <section className="card">
            <div className="card__header">
              <h2 className="card__title">Buku</h2>
              <span className="card__meta">{books ? `${books.length} hasil` : 'Mencari…'}</span>
            </div>
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Judul</th>
                    <th className="num">Tersedia</th>
                  </tr>
                </thead>
                <tbody>
                  {showSkeleton ? <SkeletonRows columns={3} rows={4} /> : null}
                  {(books || []).slice(0, LIMIT).map((book) => (
                    <tr key={book.id}>
                      <td><Link className="row-link mono" to={`/buku?q=${encodeURIComponent(book.id)}`}>{book.id}</Link></td>
                      <td>
                        <div className="cell-primary">{book.title}</div>
                        <div className="cell-secondary">{book.author} · {book.category}</div>
                      </td>
                      <td className="num">
                        <span className={`badge ${book.available ? 'badge--success' : 'badge--danger'}`}>
                          {book.availableCopies} / {book.totalCopies}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {books && books.length === 0 ? (
                    <tr><td colSpan="3"><EmptyState title="Tidak ada buku yang sesuai" hint="Coba kata kunci lain." /></td></tr>
                  ) : null}
                </tbody>
              </table>
            </div>
            {books && books.length > LIMIT ? (
              <div className="card__footer">
                <Link className="row-link" to={`/buku?q=${encodeURIComponent(q)}`}>
                  Lihat semua {books.length} hasil di Data Buku
                </Link>
              </div>
            ) : null}
          </section>

          <section className="card">
            <div className="card__header">
              <h2 className="card__title">Anggota</h2>
              <span className="card__meta">{members ? `${members.length} hasil` : 'Mencari…'}</span>
            </div>
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Nama</th>
                    <th>Kategori</th>
                  </tr>
                </thead>
                <tbody>
                  {showSkeleton ? <SkeletonRows columns={3} rows={4} /> : null}
                  {(members || []).slice(0, LIMIT).map((member) => (
                    <tr key={member.id}>
                      <td><Link className="row-link mono" to={`/anggota?q=${encodeURIComponent(member.id)}`}>{member.id}</Link></td>
                      <td>
                        <div className="cell-primary">{member.name}</div>
                        <div className="cell-secondary mono-sub">{member.identityNumber}</div>
                      </td>
                      <td>
                        <span className="badge badge--info">{member.categoryLabel}</span>
                        <div className="cell-secondary">
                          {member.activeLoanCount}/{member.loanQuota} dipinjam · {formatRupiah(member.fineRatePerDay)}/hari
                        </div>
                      </td>
                    </tr>
                  ))}
                  {members && members.length === 0 ? (
                    <tr><td colSpan="3"><EmptyState title="Tidak ada anggota yang sesuai" hint="Coba nama atau NIM/NIP lain." /></td></tr>
                  ) : null}
                </tbody>
              </table>
            </div>
            {members && members.length > LIMIT ? (
              <div className="card__footer">
                <Link className="row-link" to={`/anggota?q=${encodeURIComponent(q)}`}>
                  Lihat semua {members.length} hasil di Data Anggota
                </Link>
              </div>
            ) : null}
          </section>
        </div>
      )}
    </>
  )
}
