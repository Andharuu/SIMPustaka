/**
 * Daftar kategori bidang ilmu untuk katalog buku SIMPustaka.
 * Mencakup seluruh kategori bawaan data awal serta bidang keilmuan tambahan.
 */
export const BOOK_CATEGORIES = [
  'Informatika',
  'Basis Data',
  'Jaringan Komputer',
  'Rekayasa Perangkat Lunak',
  'Sistem Operasi',
  'Kecerdasan Buatan',
  'Keamanan Siber',
  'Elektronika',
  'Teknik Elektro',
  'Matematika',
  'Statistika',
  'Fisika',
  'Kimia',
  'Biologi',
  'Ekonomi & Bisnis',
  'Manajemen',
  'Akuntansi',
  'Hukum',
  'Pendidikan',
  'Bahasa & Sastra',
  'Desain & Seni',
  'Umum',
]

export function buildCategoryOptions(currentValue) {
  const list = [...BOOK_CATEGORIES]
  if (currentValue && !list.includes(currentValue)) {
    list.unshift(currentValue)
  }
  return list.map((category) => ({
    value: category,
    label: category,
  }))
}
