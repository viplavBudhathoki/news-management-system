import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import formStyles from '../styles/Forms.module.css';

export default function ConfirmModal({
  isOpen,
  title = 'Confirm Action',
  message,
  confirmLabel = 'Delete',
  loading = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!isOpen || loading) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, loading, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className={formStyles.modalOverlay}
      style={{ zIndex: 1100 }}
      onClick={() => !loading && onCancel()}
    >
      <div
        className={formStyles.modal}
        style={{ maxWidth: '440px' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className={formStyles.modalHeader}>
          <h3 className={formStyles.modalTitle} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertTriangle size={20} style={{ color: '#ef4444' }} />
            <span>{title}</span>
          </h3>
          <button
            type="button"
            className={formStyles.modalClose}
            onClick={onCancel}
            disabled={loading}
            aria-label="Close confirmation"
          >
            <X size={20} />
          </button>
        </div>

        <div className={formStyles.modalBody}>
          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '0.95rem', margin: 0 }}>
            {message}
          </p>
        </div>

        <div className={formStyles.modalFooter}>
          <button
            type="button"
            onClick={onCancel}
            className={`${formStyles.btn} ${formStyles.btnSecondary}`}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`${formStyles.btn} ${formStyles.btnDanger}`}
            disabled={loading}
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
