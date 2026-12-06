import { useEffect, useRef } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { IconSearch, IconX } from './Icons.jsx'
import { SEARCH_PATH, closeSearch, openSearch, searchUrl, trackLocation } from '../lib/searchNav.js'

/**
 * Kotak pencarian global di topbar.
 *
 * Memfokuskan kotak ini membuka halaman Pencarian Data; kata kunci disimpan di
 * URL (`?q=`) sehingga halaman hasil membacanya langsung. Esc menutup pencarian
 * dan mengembalikan ke halaman terakhir.
 */
export default function SearchCommand() {
  const location = useLocation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const inputRef = useRef(null)

  const onSearchPage = location.pathname === SEARCH_PATH
  const query = onSearchPage ? params.get('q') || '' : ''

  useEffect(() => {
    trackLocation(location)
  }, [location])

  const open = () => {
    if (!onSearchPage) openSearch(navigate)
  }

  const close = () => {
    inputRef.current?.blur()
    closeSearch(navigate)
  }

  // Ctrl/Cmd + K memfokuskan pencarian (fokus lalu membuka halaman).
  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        inputRef.current?.focus()
        if (!onSearchPage) openSearch(navigate)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [navigate, onSearchPage])

  // Esc di mana pun pada halaman pencarian = batal mencari.
  useEffect(() => {
    if (!onSearchPage) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        inputRef.current?.blur()
        closeSearch(navigate)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [navigate, onSearchPage])

  const handleChange = (event) => {
    const value = event.target.value
    if (onSearchPage) {
      navigate(searchUrl(value), { replace: true })
    } else {
      openSearch(navigate, value)
    }
  }

  const handleClear = () => {
    if (query) {
      navigate(searchUrl(''), { replace: true })
      inputRef.current?.focus()
    } else {
      close()
    }
  }

  return (
    <div className="searchbox">
      <div className={`searchbox__field${onSearchPage ? ' searchbox__field--focus' : ''}`}>
        <IconSearch className="searchbox__icon" />
        <input
          ref={inputRef}
          type="text"
          role="searchbox"
          inputMode="search"
          autoComplete="off"
          value={query}
          onChange={handleChange}
          onFocus={open}
          onClick={open}
          placeholder="Cari buku, anggota, atau ID…"
          aria-label="Pencarian global"
        />
        {onSearchPage ? (
          <button
            type="button"
            className="searchbox__clear"
            onClick={handleClear}
            aria-label={query ? 'Bersihkan pencarian' : 'Tutup pencarian'}
            title={query ? 'Bersihkan' : 'Tutup (Esc)'}
          >
            <IconX size={14} />
          </button>
        ) : (
          <kbd className="searchbox__kbd">Ctrl K</kbd>
        )}
      </div>
    </div>
  )
}
