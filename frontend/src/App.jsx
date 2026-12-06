import { useEffect, useState } from 'react'
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import logoImg from './logo/logo.png'
import DashboardPage from './pages/DashboardPage.jsx'
import BooksPage from './pages/BooksPage.jsx'
import MembersPage from './pages/MembersPage.jsx'
import LoansPage from './pages/LoansPage.jsx'
import ReturnsPage from './pages/ReturnsPage.jsx'
import HistoryPage from './pages/HistoryPage.jsx'
import SearchPage from './pages/SearchPage.jsx'
import SearchCommand from './components/SearchCommand.jsx'
import ThemeToggle from './components/ThemeToggle.jsx'
import { ToastProvider } from './components/Toast.jsx'
import {
  IconArrowIn,
  IconArrowOut,
  IconBook,
  IconDashboard,
  IconHistory,
  IconMenu,
  IconPanelClose,
  IconPanelOpen,
  IconUsers,
  IconX,
} from './components/Icons.jsx'

const NAV_ITEMS = [
  { to: '/', label: 'Dasbor', Icon: IconDashboard, end: true },
  { to: '/buku', label: 'Data Buku', Icon: IconBook },
  { to: '/anggota', label: 'Data Anggota', Icon: IconUsers },
  { to: '/peminjaman', label: 'Peminjaman', Icon: IconArrowOut },
  { to: '/pengembalian', label: 'Pengembalian', Icon: IconArrowIn },
  { to: '/riwayat', label: 'Riwayat Transaksi', Icon: IconHistory },
]

const SIDEBAR_KEY = 'simpustaka-sidebar'
const PILL_SPRING = { type: 'spring', stiffness: 520, damping: 40 }

export default function App() {
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_KEY) === 'collapsed'
    } catch {
      return false
    }
  })
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_KEY, collapsed ? 'collapsed' : 'expanded')
    } catch {
      // Penyimpanan diblokir: pilihan hanya berlaku untuk sesi ini.
    }
  }, [collapsed])

  // Drawer mobile menutup otomatis saat pindah halaman atau menekan Escape.
  useEffect(() => {
    setDrawerOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!drawerOpen) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') setDrawerOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [drawerOpen])

  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <div
          className="app-shell"
          data-sidebar={collapsed ? 'collapsed' : 'expanded'}
          data-drawer={drawerOpen ? 'open' : 'closed'}
        >
          <aside className="sidebar" aria-label="Menu utama">
            <div className="brand">
              <span className="brand__mark">
                <img className="brand__logo" src={logoImg} alt="Logo SIMPustaka" />
              </span>
              <span className="brand__text">
                <span className="brand__name">SIMPustaka</span>
                <span className="brand__sub">Library Management</span>
              </span>
              <button
                type="button"
                className="btn btn--ghost btn--icon btn--sm brand__close"
                onClick={() => setDrawerOpen(false)}
                aria-label="Tutup menu"
              >
                <IconX size={16} />
              </button>
            </div>

            <nav className="nav" aria-label="Navigasi utama">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) => `nav__item${isActive ? ' nav__item--active' : ''}`}
                >
                  {({ isActive }) => (
                    <>
                      {isActive ? (
                        <motion.span className="nav__pill" layoutId="nav-pill" transition={PILL_SPRING} />
                      ) : null}
                      <item.Icon className="nav__icon" size={18} />
                      <span className="nav__label">{item.label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </nav>
          </aside>

          <AnimatePresence>
            {drawerOpen ? (
              <motion.div
                className="scrim"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setDrawerOpen(false)}
              />
            ) : null}
          </AnimatePresence>

          <div className="app-body">
            <header className="topbar">
              <button
                type="button"
                className="btn btn--ghost btn--icon btn--sm topbar__menu"
                onClick={() => setDrawerOpen(true)}
                aria-label="Buka menu"
              >
                <IconMenu size={18} />
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--icon btn--sm topbar__collapse"
                onClick={() => setCollapsed((current) => !current)}
                aria-label={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
                aria-expanded={!collapsed}
                title={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
              >
                {collapsed ? <IconPanelOpen size={18} /> : <IconPanelClose size={18} />}
              </button>
              <SearchCommand />
              <div className="topbar__user">
                <ThemeToggle />
                <span className="topbar__avatar" aria-hidden="true">PP</span>
                <span className="topbar__usertext">
                  <span className="topbar__username">Petugas Perpustakaan</span>
                  <span className="topbar__userrole">Admin / Operator</span>
                </span>
              </div>
            </header>

            <main className="main">
              <div className="main__inner">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    className="page"
                    key={location.pathname}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Routes location={location}>
                      <Route path="/" element={<DashboardPage />} />
                      <Route path="/buku" element={<BooksPage />} />
                      <Route path="/anggota" element={<MembersPage />} />
                      <Route path="/pencarian" element={<SearchPage />} />
                      <Route path="/peminjaman" element={<LoansPage />} />
                      <Route path="/pengembalian" element={<ReturnsPage />} />
                      <Route path="/riwayat" element={<HistoryPage />} />
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                  </motion.div>
                </AnimatePresence>
              </div>
            </main>
          </div>
        </div>
      </ToastProvider>
    </MotionConfig>
  )
}
