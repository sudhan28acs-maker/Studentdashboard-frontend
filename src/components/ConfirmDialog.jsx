export default function ConfirmDialog({ isOpen, studentName, onCancel, onConfirm, isDeleting }) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onCancel} role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="modal-panel modal-panel-sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="confirm-title">Delete Student</h2>
          <button type="button" className="icon-btn" onClick={onCancel} aria-label="Close dialog">
            ✕
          </button>
        </div>
        <div className="confirm-body">
          <p>
            Are you sure you want to remove <strong>{studentName}</strong>? This action cannot be undone.
          </p>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={isDeleting}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={isDeleting}>
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
