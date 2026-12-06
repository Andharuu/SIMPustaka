import { IconSearch } from './Icons.jsx'

/** Keadaan kosong: ikon, judul, dan petunjuk tindakan berikutnya. */
export default function EmptyState({ title, hint, Icon = IconSearch }) {
  return (
    <div className="empty-state">
      <span className="empty-state__icon"><Icon size={20} /></span>
      <strong className="empty-state__title">{title}</strong>
      {hint ? <span className="empty-state__hint">{hint}</span> : null}
    </div>
  )
}
