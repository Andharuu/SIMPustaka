/** Nomor halaman ringkas: 1 … 4 5 6 … 12 */
function pageNumbers(page, pageCount) {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1)
  const pages = new Set([1, pageCount, page - 1, page, page + 1])
  const sorted = [...pages].filter((p) => p >= 1 && p <= pageCount).sort((a, b) => a - b)
  const result = []
  sorted.forEach((p, index) => {
    if (index > 0 && p - sorted[index - 1] > 1) result.push('…')
    result.push(p)
  })
  return result
}

/** Kontrol paginasi; tidak tampil bila seluruh data muat dalam satu halaman. */
export default function Pagination({ pager }) {
  const { page, pageCount, total, from, to, pageSize, setPage } = pager
  if (total <= pageSize) return null

  return (
    <nav className="pagination" aria-label="Paginasi">
      <span className="pagination__info">Menampilkan {from}–{to} dari {total}</span>
      <div className="pagination__controls">
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => setPage(page - 1)}
          disabled={page <= 1}
        >
          Sebelumnya
        </button>
        {pageNumbers(page, pageCount).map((p, index) => (
          p === '…' ? (
            <span key={`gap-${index}`} className="pagination__gap" aria-hidden="true">…</span>
          ) : (
            <button
              key={p}
              type="button"
              className={`pagination__page${p === page ? ' pagination__page--active' : ''}`}
              aria-current={p === page ? 'page' : undefined}
              aria-label={`Halaman ${p}`}
              onClick={() => setPage(p)}
            >
              {p}
            </button>
          )
        ))}
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => setPage(page + 1)}
          disabled={page >= pageCount}
        >
          Berikutnya
        </button>
      </div>
    </nav>
  )
}
