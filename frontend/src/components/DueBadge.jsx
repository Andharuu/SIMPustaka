/** Badge sisa hari menuju jatuh tempo: merah bila terlambat, kuning bila <= 2 hari. */
export default function DueBadge({ loan }) {
  if (!loan.active) return null
  const days = loan.daysUntilDue

  if (loan.overdue) {
    return <span className="badge badge--danger">Terlambat {Math.abs(days)} hari</span>
  }
  if (days === 0) {
    return <span className="badge badge--warning">Jatuh tempo hari ini</span>
  }
  return (
    <span className={`badge ${days <= 2 ? 'badge--warning' : 'badge--info'}`}>
      {days} hari lagi
    </span>
  )
}
