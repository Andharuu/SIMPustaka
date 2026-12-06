import { motion } from 'motion/react'

/** Pilihan segmen dengan latar aktif yang meluncur; `count` opsional per pilihan. */
export default function SegmentedControl({ options, value, onChange, layoutId, ariaLabel }) {
  return (
    <div className="viewtoggle" role="group" aria-label={ariaLabel}>
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            className={`viewtoggle__btn${active ? ' viewtoggle__btn--active' : ''}`}
            onClick={() => onChange(option.value)}
            aria-pressed={active}
          >
            {active ? (
              <motion.span
                className="viewtoggle__thumb"
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 520, damping: 40 }}
              />
            ) : null}
            <span>{option.label}</span>
            {option.count !== undefined ? <span className="viewtoggle__count">{option.count}</span> : null}
          </button>
        )
      })}
    </div>
  )
}
