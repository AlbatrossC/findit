import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CheckCircle2, CircleAlert, LoaderCircle, SearchX, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const notify = useCallback((message, type = 'success') => {
    window.clearTimeout(timerRef.current);
    setToast({ message, type });
    timerRef.current = window.setTimeout(() => setToast(null), 3800);
  }, []);

  return (
    <ToastContext.Provider value={notify}>
      {children}
      {toast && (
        <div
          role="status"
          className="fixed right-4 top-20 z-[70] flex max-w-sm items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 shadow-xl"
        >
          {toast.type === 'error' ? (
            <CircleAlert className="text-rose-600" size={18} />
          ) : (
            <CheckCircle2 className="text-emerald-600" size={18} />
          )}
          <span className="flex-1 text-sm font-medium">{toast.message}</span>
          <button onClick={() => setToast(null)} aria-label="Dismiss">
            <X size={16} />
          </button>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export const useToast = () => {
  const value = useContext(ToastContext);
  if (!value) throw new Error('useToast must be used inside ToastProvider');
  return value;
};

const variants = {
  primary: 'bg-ink text-white hover:bg-findit-700',
  secondary: 'border border-line bg-white text-ink hover:bg-slate-50',
  soft: 'bg-findit-50 text-findit-700 hover:bg-findit-100',
  danger: 'bg-rose-50 text-rose-700 hover:bg-rose-100',
};

const sizes = {
  sm: 'px-3 py-2 text-xs',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-5 py-3 text-sm',
};

export function Button({ variant = 'primary', loading, size = 'md', className = '', children, ...props }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition focus:outline-none focus:ring-4 focus:ring-findit-100 disabled:pointer-events-none disabled:opacity-60 ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <LoaderCircle size={16} className="animate-spin" />}
      {children}
    </button>
  );
}

export function Input({ label, error, hint, as = 'input', className = '', ...props }) {
  const Tag = as;
  return (
    <label className="block space-y-1.5">
      {label && (
        <span className="block text-sm font-semibold">
          {label}
          {props.required && <span className="ml-1 text-rose-600">*</span>}
        </span>
      )}
      <Tag className={`field ${className}`} aria-invalid={Boolean(error)} {...props} />
      {error ? (
        <span className="block text-xs text-rose-600">{error}</span>
      ) : hint ? (
        <span className="block text-xs text-muted">{hint}</span>
      ) : null}
    </label>
  );
}

export function Loading({ label = 'Loading', fullPage = false }) {
  return (
    <div
      className={`flex items-center justify-center gap-3 text-sm text-muted ${fullPage ? 'min-h-[55vh]' : 'py-12'}`}
      role="status"
    >
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-findit-100 border-t-findit-700" />
      {label}
    </div>
  );
}

export function EmptyState({ title = 'Nothing here yet', description = 'Try changing your filters or come back later.', action }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      <span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-findit-50 text-findit-700">
        <SearchX size={22} />
      </span>
      <h3 className="font-semibold">{title}</h3>
      <p className="mx-auto mt-1 max-w-sm text-sm text-muted">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
