import { createContext, useContext, useState, useCallback, useId } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success', duration = 4000) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type, duration }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration + 300);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="toast-container">
        {toasts.map(toast => (
          <Toast key={toast.id} {...toast} onDismiss={() => removeToast(toast.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function Toast({ id, message, type, duration, onDismiss }) {
  const icons = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ' };
  const colors = {
    success: 'var(--accent-success)',
    error:   'var(--accent-danger)',
    warning: 'var(--accent-warning)',
    info:    'var(--accent-info)',
  };

  return (
    <div
      className="toast-enter"
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '10px',
        padding: '12px 16px',
        background: 'var(--bg-2)',
        border: `1px solid ${colors[type]}40`,
        borderLeft: `4px solid ${colors[type]}`,
        borderRadius: 'var(--radius)',
        boxShadow: 'var(--shadow-lg)',
        backdropFilter: 'blur(12px)',
        pointerEvents: 'all',
        cursor: 'pointer',
        maxWidth: '380px',
        color: 'var(--text)',
        fontSize: '0.875rem',
        lineHeight: 1.4,
        position: 'relative',
        overflow: 'hidden',
      }}
      onClick={onDismiss}
    >
      <span style={{ color: colors[type], fontWeight: 700, fontSize: '1rem', flexShrink: 0 }}>
        {icons[type]}
      </span>
      <span style={{ flex: 1 }}>{message}</span>
      {/* Progress bar */}
      <div style={{
        position: 'absolute',
        bottom: 0, left: 0,
        height: '3px',
        background: colors[type],
        width: '100%',
        animation: `loadBar ${duration}ms linear forwards`,
        transformOrigin: 'left',
      }} />
    </div>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be inside ToastProvider');
  return ctx.addToast;
}
