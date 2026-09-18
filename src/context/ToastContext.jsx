import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { Check, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info', duration = 3500) => {
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type, isExiting: false }]);

    setTimeout(() => {
      // Start exit animation
      setToasts((prev) =>
        prev.map((t) => (t.id === id ? { ...t, isExiting: true } : t))
      );

      // Remove after animation completes
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 200);
    }, duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, isExiting: true } : t))
    );
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 200);
  }, []);

  const success = useCallback((msg, dur) => addToast(msg, 'success', dur), [addToast]);
  const error = useCallback((msg, dur) => addToast(msg, 'error', dur), [addToast]);
  const info = useCallback((msg, dur) => addToast(msg, 'info', dur), [addToast]);
  const warning = useCallback((msg, dur) => addToast(msg, 'warning', dur), [addToast]);

  const toastApi = useMemo(
    () => ({ success, error, info, warning }),
    [success, error, info, warning]
  );

  const value = useMemo(() => ({ toast: toastApi }), [toastApi]);

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return (
          <span className="toast-icon-badge" aria-hidden="true">
            <Check size={13} strokeWidth={3} />
          </span>
        );
      case 'error':
        return (
          <span className="toast-icon-badge" aria-hidden="true">
            <X size={13} strokeWidth={3} />
          </span>
        );
      case 'warning':
        return (
          <span className="toast-icon-badge" aria-hidden="true">
            <AlertTriangle size={12} strokeWidth={2.5} />
          </span>
        );
      default:
        return (
          <span className="toast-icon-badge" aria-hidden="true">
            <Info size={13} strokeWidth={2.75} />
          </span>
        );
    }
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      
      {/* Toast container portal/overlay */}
      <div className="toast-container">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`toast-item toast-${t.type} ${t.isExiting ? 'exit' : ''}`}
            role="alert"
            onClick={() => removeToast(t.id)}
            title="Click to dismiss"
          >
            {getIcon(t.type)}
            <div style={{ wordBreak: 'break-word', lineHeight: '1.35' }}>
              {t.message}
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context.toast;
};
