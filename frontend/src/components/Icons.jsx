import {
  AlarmClock,
  ArrowUpDown,
  Banknote,
  BookDown,
  BookOpen,
  BookUp,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  History,
  Info,
  LayoutDashboard,
  LayoutGrid,
  List,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sun,
  Trash2,
  TriangleAlert,
  Users,
  X,
} from 'lucide-react'

/**
 * Barrel ikon proyek. Seluruh ikon berasal dari Lucide (lucide-react) agar
 * garis, sudut, dan ukuran konsisten. Nama `Icon*` dipertahankan supaya
 * komponen lain tidak perlu tahu library di baliknya.
 */
const withDefaults = (Component) => {
  const Wrapped = ({ size = 16, strokeWidth = 1.75, ...rest }) => (
    <Component size={size} strokeWidth={strokeWidth} {...rest} />
  )
  Wrapped.displayName = `Icon(${Component.displayName || Component.name || 'lucide'})`
  return Wrapped
}

export const IconDashboard = withDefaults(LayoutDashboard)
export const IconBook = withDefaults(BookOpen)
export const IconUsers = withDefaults(Users)
export const IconSearch = withDefaults(Search)
export const IconArrowOut = withDefaults(BookUp)
export const IconArrowIn = withDefaults(BookDown)
export const IconHistory = withDefaults(History)
export const IconPlus = withDefaults(Plus)
export const IconCheck = withDefaults(Check)
export const IconCircleCheck = withDefaults(CircleCheck)
export const IconAlert = withDefaults(CircleAlert)
export const IconAlertTriangle = withDefaults(TriangleAlert)
export const IconInfo = withDefaults(Info)
export const IconRefresh = withDefaults(RefreshCw)
export const IconChevronDown = withDefaults(ChevronDown)
export const IconChevronLeft = withDefaults(ChevronLeft)
export const IconChevronRight = withDefaults(ChevronRight)
export const IconGrid = withDefaults(LayoutGrid)
export const IconList = withDefaults(List)
export const IconX = withDefaults(X)
export const IconSort = withDefaults(ArrowUpDown)
export const IconEdit = withDefaults(Pencil)
export const IconTrash = withDefaults(Trash2)
export const IconSun = withDefaults(Sun)
export const IconMoon = withDefaults(Moon)
export const IconMenu = withDefaults(Menu)
export const IconPanelClose = withDefaults(PanelLeftClose)
export const IconPanelOpen = withDefaults(PanelLeftOpen)
export const IconClock = withDefaults(AlarmClock)
export const IconMoney = withDefaults(Banknote)
