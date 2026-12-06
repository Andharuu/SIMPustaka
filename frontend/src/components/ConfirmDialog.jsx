import Modal from './Modal.jsx'
import { IconAlertTriangle } from './Icons.jsx'

/**
 * Dialog konfirmasi penghapusan yang tampil di tengah layar.
 */
export default function ConfirmDialog({
  open,
  title = 'Konfirmasi Penghapusan',
  message,
  confirmLabel = 'Ya, Hapus',
  cancelLabel = 'Batal',
  busy = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title} size="sm" closeDisabled={busy}>
      <div className="confirm-dialog">
        <div className="confirm-dialog__icon" aria-hidden="true">
          <IconAlertTriangle size={22} />
        </div>
        <div className="confirm-dialog__content">
          <p className="confirm-dialog__message">{message}</p>
          <p className="confirm-dialog__hint">Data yang sudah dihapus tidak dapat dikembalikan.</p>
        </div>
      </div>

      <div className="modal__actions">
        <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={busy}>
          {cancelLabel}
        </button>
        <button type="button" className="btn btn--danger-solid" onClick={onConfirm} disabled={busy}>
          {busy ? 'Menghapus…' : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
