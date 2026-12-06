import COVER_MAP from './bookCovers.json'

/**
 * Manajemen sampul buku dari Open Library & palet fallback ringan (tanpa SVG berat).
 */

const CACHE_KEY = 'simpustaka.bookCovers.v1'

const CATEGORY_GRADIENTS = {
  Informatika: 'linear-gradient(145deg, #1e1b4b 0%, #3730a3 55%, #4f46e5 100%)',
  'Basis Data': 'linear-gradient(145deg, #042f2e 0%, #0f766e 55%, #14b8a6 100%)',
  'Jaringan Komputer': 'linear-gradient(145deg, #082f49 0%, #0369a1 55%, #0ea5e9 100%)',
  'Rekayasa Perangkat Lunak': 'linear-gradient(145deg, #2e1065 0%, #6d28d9 55%, #8b5cf6 100%)',
  'Sistem Operasi': 'linear-gradient(145deg, #18181b 0%, #3f3f46 55%, #52525b 100%)',
  'Kecerdasan Buatan': 'linear-gradient(145deg, #311042 0%, #86198f 55%, #c026d3 100%)',
  'Keamanan Siber': 'linear-gradient(145deg, #052e16 0%, #15803d 55%, #22c55e 100%)',
  Elektronika: 'linear-gradient(145deg, #431407 0%, #c2410c 55%, #ea580c 100%)',
  'Teknik Elektro': 'linear-gradient(145deg, #422006 0%, #b45309 55%, #d97706 100%)',
  Matematika: 'linear-gradient(145deg, #172554 0%, #1d4ed8 55%, #3b82f6 100%)',
  Statistika: 'linear-gradient(145deg, #0c4a6e 0%, #0284c7 55%, #38bdf8 100%)',
  Fisika: 'linear-gradient(145deg, #1e1b4b 0%, #4338ca 55%, #6366f1 100%)',
  Kimia: 'linear-gradient(145deg, #064e3b 0%, #059669 55%, #10b981 100%)',
  Biologi: 'linear-gradient(145deg, #14532d 0%, #16a34a 55%, #22c55e 100%)',
  'Ekonomi & Bisnis': 'linear-gradient(145deg, #451a03 0%, #b45309 55%, #d97706 100%)',
  Manajemen: 'linear-gradient(145deg, #3b0764 0%, #7e22ce 55%, #9333ea 100%)',
  Akuntansi: 'linear-gradient(145deg, #1e293b 0%, #475569 55%, #64748b 100%)',
  Hukum: 'linear-gradient(145deg, #450a0a 0%, #991b1b 55%, #dc2626 100%)',
  Pendidikan: 'linear-gradient(145deg, #4c0519 0%, #be123c 55%, #e11d48 100%)',
  'Bahasa & Sastra': 'linear-gradient(145deg, #4a044e 0%, #a21caf 55%, #c026d3 100%)',
  'Desain & Seni': 'linear-gradient(145deg, #500724 0%, #db2777 55%, #ec4899 100%)',
  Umum: 'linear-gradient(145deg, #1f2937 0%, #374151 55%, #4b5563 100%)',
}

const DEFAULT_GRADIENT = 'linear-gradient(145deg, #1e1b4b 0%, #3730a3 55%, #4f46e5 100%)'

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')
  } catch {
    return {}
  }
}

function writeCache(cache) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache))
  } catch {
    // Abaikan bila localStorage penuh
  }
}

const runtimeCache = readCache()
const inflight = new Map()

export function getBookCoverGradient(category) {
  return CATEGORY_GRADIENTS[category] || DEFAULT_GRADIENT
}

export function getCachedBookCoverUrl(book) {
  const key = `${book.id}:${book.title}`
  return runtimeCache[key] || COVER_MAP[book.id] || null
}

/**
 * Untuk buku baru yang belum ada di daftar bawaan, cari sampul secara otomatis
 * lewat Open Library Search API lalu simpan hasilnya ke cache lokal.
 */
export async function resolveDynamicBookCover(book) {
  const existing = getCachedBookCoverUrl(book)
  if (existing) return existing

  const key = `${book.id}:${book.title}`
  if (inflight.has(key)) return inflight.get(key)

  const job = (async () => {
    const queries = [`${book.title} ${book.author}`, book.title, book.category].filter(Boolean)
    for (const q of queries) {
      try {
        const res = await fetch(
          `https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=3`,
        )
        if (!res.ok) continue
        const data = await res.json()
        const hit = (data.docs || []).find((doc) => doc.cover_i)
        if (hit?.cover_i) {
          const url = `https://covers.openlibrary.org/b/id/${hit.cover_i}-M.jpg`
          runtimeCache[key] = url
          writeCache(runtimeCache)
          return url
        }
      } catch {
        // Lanjutkan ke query berikutnya
      }
    }
    return null
  })().finally(() => {
    inflight.delete(key)
  })

  inflight.set(key, job)
  return job
}
