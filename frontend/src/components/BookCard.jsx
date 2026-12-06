import { useEffect, useState } from 'react'
import {
  getBookCoverGradient,
  getCachedBookCoverUrl,
  resolveDynamicBookCover,
} from '../lib/bookCover.js'
import { IconEdit, IconTrash } from './Icons.jsx'

/** Kartu buku dengan gambar sampul sebagai latar penuh untuk tampilan galeri. */
export default function BookCard({ book, onEdit, onDelete }) {
  const [coverUrl, setCoverUrl] = useState(() => getCachedBookCoverUrl(book))
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    const cached = getCachedBookCoverUrl(book)
    setCoverUrl(cached)
    setImgError(false)
    if (cached) return undefined

    let active = true
    resolveDynamicBookCover(book).then((url) => {
      if (active && url) setCoverUrl(url)
    })
    return () => {
      active = false
    }
  }, [book])

  return (
    <article
      className={`book-card book-card--covered${book.available ? '' : ' book-card--empty'}`}
      style={{ background: getBookCoverGradient(book.category) }}
    >
      {coverUrl && !imgError ? (
        <img
          className="book-card__cover-img"
          src={coverUrl}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setImgError(true)}
        />
      ) : null}

      <div className="book-card__scrim" aria-hidden="true" />

      <div className="book-card__content">
        <div className="book-card__top">
          <span className="book-card__id">{book.id}</span>
          <span className={`badge ${book.available ? 'badge--success' : 'badge--danger'}`}>
            {book.available ? 'Tersedia' : 'Habis'}
          </span>
        </div>

        <h3 className="book-card__title" title={book.title}>{book.title}</h3>
        <p className="book-card__author">{book.author}</p>

        <div className="book-card__foot">
          <span className="chip">{book.category}</span>
          <span className="book-card__stock">
            <strong>{book.availableCopies}</strong> / {book.totalCopies} eksemplar
          </span>
        </div>

        <div className="book-card__actions">
          <button
            type="button"
            className="btn btn--cover btn--icon btn--sm"
            onClick={() => onEdit(book)}
            aria-label={`Ubah buku ${book.title}`}
            title="Ubah buku"
          >
            <IconEdit size={15} />
          </button>
          <button
            type="button"
            className="btn btn--cover-danger btn--icon btn--sm"
            onClick={() => onDelete(book)}
            aria-label={`Hapus buku ${book.title}`}
            title="Hapus buku"
          >
            <IconTrash size={15} />
          </button>
        </div>
      </div>
    </article>
  )
}
