import { AnimatePresence, motion } from 'motion/react'
import { IconMoon, IconSun } from './Icons.jsx'
import { useTheme } from '../lib/hooks.js'

/** Tombol ganti tema; ikon berputar saat bertukar. */
export default function ThemeToggle() {
  const [theme, toggle] = useTheme()
  const dark = theme === 'dark'

  return (
    <button
      type="button"
      className="btn btn--ghost btn--icon btn--sm theme-toggle"
      onClick={toggle}
      aria-label={dark ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'}
      title={dark ? 'Tema terang' : 'Tema gelap'}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={dark ? 'sun' : 'moon'}
          style={{ display: 'grid' }}
          initial={{ opacity: 0, rotate: -70, scale: 0.6 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 70, scale: 0.6 }}
          transition={{ duration: 0.16 }}
        >
          {dark ? <IconSun /> : <IconMoon />}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}
