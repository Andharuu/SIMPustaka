import { motion } from 'motion/react'
import { IconGrid, IconList } from './Icons.jsx'

const OPTIONS = [
  { value: 'table', label: 'Tabel', Icon: IconList, title: 'Tampilan tabel' },
  { value: 'gallery', label: 'Galeri', Icon: IconGrid, title: 'Tampilan galeri' },
]

/** Pilihan tampilan tabel/galeri; latar aktif meluncur antar pilihan. */
export default function ViewToggle({ value, onChange }) {
  return (
    <div className="viewtoggle" role="group" aria-label="Pilih tampilan data">
      {OPTIONS.map(({ value: optionValue, label, Icon, title }) => {
        const active = value === optionValue
        return (
          <button
            key={optionValue}
            type="button"
            className={`viewtoggle__btn${active ? ' viewtoggle__btn--active' : ''}`}
            onClick={() => onChange(optionValue)}
            aria-pressed={active}
            title={title}
          >
            {active ? (
              <motion.span
                className="viewtoggle__thumb"
                layoutId="viewtoggle-thumb"
                transition={{ type: 'spring', stiffness: 520, damping: 40 }}
              />
            ) : null}
            <Icon size={15} />
            <span>{label}</span>
          </button>
        )
      })}
    </div>
  )
}
