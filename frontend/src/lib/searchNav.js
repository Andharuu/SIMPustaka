/**
 * Navigasi halaman pencarian.
 *
 * Halaman /pencarian dibuka saat kotak pencarian difokuskan dan ditutup dengan
 * Esc atau tombol Batal. Modul ini mengingat halaman terakhir sebelum pencarian
 * agar penutupan mengembalikan petugas ke sana.
 */
export const SEARCH_PATH = '/pencarian'

let lastPath = '/'
let pushedBySearch = false

/** Dipanggil pada setiap perubahan lokasi; mengingat halaman non-pencarian terakhir. */
export function trackLocation(location) {
  if (location.pathname === SEARCH_PATH) return
  lastPath = `${location.pathname}${location.search}`
  pushedBySearch = false
}

export function searchUrl(query = '') {
  return query ? `${SEARCH_PATH}?q=${encodeURIComponent(query)}` : SEARCH_PATH
}

export function openSearch(navigate, query = '') {
  if (window.location.pathname === SEARCH_PATH) {
    // Fokus, klik, dan ketikan bisa datang sebelum React merender ulang.
    // Teruskan kata kunci tanpa menambah entri riwayat.
    if (query) navigate(searchUrl(query), { replace: true })
    return
  }
  pushedBySearch = true
  navigate(searchUrl(query))
}

/** Kembali ke halaman sebelum pencarian (tanpa menumpuk riwayat peramban). */
export function closeSearch(navigate) {
  if (pushedBySearch) {
    pushedBySearch = false
    navigate(-1)
  } else {
    navigate(lastPath, { replace: true })
  }
}
