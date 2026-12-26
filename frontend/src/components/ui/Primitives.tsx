import React, { useEffect } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info,
  Loader2,
  Star,
  X
} from 'lucide-react';
import { ToastMessage } from '../../context/AppContext';

// --- Button (Minimum 48px accessible touch target) ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'amber' | 'outline' | 'danger' | 'ghost';
  size?: 'md' | 'lg' | 'sm';
  loading?: boolean;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  disabled,
  className = '',
  children,
  ...rest
}) => {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 focus-visible:ring-offset-2 disabled:opacity-55 disabled:cursor-not-allowed select-none';

  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary: 'bg-forest-700 text-white hover:bg-forest-800 active:bg-forest-900 shadow-sm',
    secondary: 'bg-mint text-forest-800 hover:bg-forest-200 border border-forest-200',
    amber: 'bg-amber-warm text-charcoal hover:bg-amber-dark hover:text-white shadow-sm',
    outline: 'bg-white text-charcoal border border-slate-300 hover:bg-slate-50',
    danger: 'bg-red-600 text-white hover:bg-red-700 shadow-sm',
    ghost: 'bg-transparent text-forest-700 hover:bg-mint/70'
  };

  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'min-h-[40px] px-3.5 py-2 text-sm',
    md: 'min-h-[48px] px-5 py-3 text-sm sm:text-base',
    lg: 'min-h-[54px] px-6 py-3.5 text-base'
  };

  return (
    <button
      disabled={disabled || loading}
      className={`${base} ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
};

// --- Card ---
export const Card: React.FC<{
  className?: string;
  children: React.ReactNode;
}> = ({ className = '', children }) => (
  <div className={`bg-white rounded-2xl border border-slate-200/90 shadow-card ${className}`}>
    {children}
  </div>
);

// --- Badge ---
export const Badge: React.FC<{
  tone?: 'forest' | 'mint' | 'amber' | 'success' | 'danger' | 'neutral' | 'info';
  className?: string;
  children: React.ReactNode;
}> = ({ tone = 'neutral', className = '', children }) => {
  const tones = {
    forest: 'bg-forest-700 text-white',
    mint: 'bg-mint text-forest-800 border border-forest-200',
    amber: 'bg-amber-soft text-amber-dark border border-amber-warm/40',
    success: 'bg-emerald-50 text-brandSuccess border border-emerald-200',
    danger: 'bg-red-50 text-red-700 border border-red-200',
    info: 'bg-sky-50 text-sky-700 border border-sky-200',
    neutral: 'bg-slate-100 text-slate-700 border border-slate-200'
  };
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
};

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const map: Record<string, { tone: 'forest' | 'mint' | 'amber' | 'success' | 'danger' | 'neutral' | 'info'; label: string }> = {
    ONLINE: { tone: 'success', label: 'ONLINE' },
    OFFLINE: { tone: 'neutral', label: 'OFFLINE' },
    ON_TRIP: { tone: 'amber', label: 'ON TRIP' },
    VERIFIED: { tone: 'success', label: 'Verified' },
    PENDING_REVIEW: { tone: 'amber', label: 'Pending KYC' },
    REJECTED: { tone: 'danger', label: 'Rejected' },
    SUSPENDED: { tone: 'danger', label: 'Suspended' },
    ACTIVE: { tone: 'success', label: 'Active' },
    PENDING_DISPATCH: { tone: 'amber', label: 'Finding Toto' },
    OFFERED: { tone: 'info', label: 'Offered to Driver' },
    MANUAL_DISPATCH_REQUIRED: { tone: 'danger', label: 'Needs Manual Dispatch' },
    CONFIRMED: { tone: 'forest', label: 'Confirmed' },
    EN_ROUTE: { tone: 'info', label: 'Driver on the Way' },
    DRIVER_ARRIVED: { tone: 'amber', label: 'Driver Arrived' },
    IN_PROGRESS: { tone: 'forest', label: 'Journey Started' },
    COMPLETED: { tone: 'success', label: 'Completed' },
    CANCELLED: { tone: 'danger', label: 'Cancelled' },
    OPEN: { tone: 'amber', label: 'Open' },
    IN_REVIEW: { tone: 'info', label: 'In Review' },
    RESOLVED: { tone: 'success', label: 'Resolved' },
    SETTLED: { tone: 'success', label: 'Settled' },
    UNSETTLED: { tone: 'amber', label: 'Unsettled' },
    PENDING_APPROVAL: { tone: 'info', label: 'Pending Approval' }
  };
  const cfg = map[status] || { tone: 'neutral' as const, label: status };
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
};

// --- Accessible Input & Select ---
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  icon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  hint,
  icon,
  id,
  className = '',
  ...rest
}) => {
  const inputId = id || (label ? `inp-${label.toLowerCase().replace(/[^a-z0-9]/g, '-')}` : undefined);
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-semibold text-charcoal mb-1.5">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
            {icon}
          </div>
        )}
        <input
          id={inputId}
          className={`w-full min-h-[48px] rounded-xl border bg-white px-3.5 py-2.5 text-sm sm:text-base text-charcoal placeholder:text-slate-400 transition focus:outline-none focus:ring-2 focus:ring-forest-700/20 focus:border-forest-700 ${
            icon ? 'pl-10' : ''
          } ${error ? 'border-red-500' : 'border-slate-300'} ${className}`}
          aria-invalid={Boolean(error)}
          {...rest}
        />
      </div>
      {hint && !error && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      {error && (
        <p role="alert" className="mt-1 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
};

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export const Select: React.FC<SelectProps> = ({
  label,
  error,
  id,
  className = '',
  children,
  ...rest
}) => {
  const selectId = id || (label ? `sel-${label.toLowerCase().replace(/[^a-z0-9]/g, '-')}` : undefined);
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={selectId} className="block text-sm font-semibold text-charcoal mb-1.5">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`w-full min-h-[48px] rounded-xl border bg-white px-3.5 py-2.5 text-sm sm:text-base text-charcoal transition focus:outline-none focus:ring-2 focus:ring-forest-700/20 focus:border-forest-700 ${
          error ? 'border-red-500' : 'border-slate-300'
        } ${className}`}
        {...rest}
      >
        {children}
      </select>
      {error && (
        <p role="alert" className="mt-1 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
};

// --- Modal / Mobile Bottom Sheet ---
export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  maxWidth?: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, maxWidth = 'max-w-lg', children }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-charcoal/55 backdrop-blur-[1px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`w-full ${maxWidth} bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-h-[92vh] flex flex-col overflow-hidden`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h3 className="text-lg font-bold text-charcoal">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

// --- Confirmation Dialog ---
export const ConfirmDialog: React.FC<{
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ open, title, message, confirmLabel = 'Confirm', danger = false, loading = false, onConfirm, onCancel }) => (
  <Modal open={open} onClose={onCancel} title={title} maxWidth="max-w-md">
    <p className="text-sm text-slate-600 mb-6">{message}</p>
    <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
      <Button variant="outline" onClick={onCancel} disabled={loading}>
        Cancel
      </Button>
      <Button variant={danger ? 'danger' : 'primary'} loading={loading} onClick={onConfirm}>
        {confirmLabel}
      </Button>
    </div>
  </Modal>
);

// --- Skeletons & States ---
export const SkeletonCard: React.FC<{ lines?: number }> = ({ lines = 3 }) => (
  <Card className="p-5 animate-pulse">
    <div className="h-5 w-1/3 bg-slate-200 rounded mb-4" />
    {Array.from({ length: lines }).map((_, i) => (
      <div key={i} className="h-3.5 bg-slate-100 rounded mb-2.5 w-full" />
    ))}
  </Card>
);

export const EmptyState: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="text-center py-10 px-4 bg-white rounded-2xl border border-dashed border-slate-300">
    {icon && <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-mint text-forest-700">{icon}</div>}
    <h4 className="text-base font-bold text-charcoal mb-1">{title}</h4>
    <p className="text-sm text-slate-500 max-w-md mx-auto mb-4">{description}</p>
    {action}
  </div>
);

export const ErrorBanner: React.FC<{ message: string; onRetry?: () => void }> = ({ message, onRetry }) => (
  <div
    role="alert"
    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm"
  >
    <div className="flex items-start gap-2.5">
      <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
      <span>{message}</span>
    </div>
    {onRetry && (
      <Button size="sm" variant="outline" onClick={onRetry} className="shrink-0">
        Retry
      </Button>
    )}
  </div>
);

// --- Toast Container ---
export const ToastContainer: React.FC<{
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;
  const styles = {
    success: 'bg-forest-700 text-white border-forest-800',
    error: 'bg-red-700 text-white border-red-800',
    warning: 'bg-amber-warm text-charcoal border-amber-dark',
    info: 'bg-charcoal text-white border-slate-700'
  };
  return (
    <div
      aria-live="polite"
      className="fixed top-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)] pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-start justify-between gap-3 px-4 py-3 rounded-xl border shadow-lg text-sm font-medium ${styles[toast.type]}`}
        >
          <div className="flex items-start gap-2">
            {toast.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            ) : toast.type === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            ) : (
              <Info className="h-4 w-4 shrink-0 mt-0.5" />
            )}
            <span>{toast.text}</span>
          </div>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            className="opacity-80 hover:opacity-100 p-0.5"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
};

// --- Screen 5 Star Rating & Quick Impression Chips ---
export const StarRatingInput: React.FC<{
  value: number;
  onChange: (rating: number) => void;
}> = ({ value, onChange }) => (
  <div className="flex items-center justify-center gap-2" role="radiogroup" aria-label="Driver rating">
    {[1, 2, 3, 4, 5].map((star) => (
      <button
        key={star}
        type="button"
        onClick={() => onChange(star)}
        aria-label={`${star} star${star > 1 ? 's' : ''}`}
        aria-checked={value === star}
        role="radio"
        className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl hover:bg-amber-soft transition"
      >
        <Star
          className={`h-8 w-8 ${
            star <= value ? 'fill-amber-warm text-amber-warm' : 'text-slate-300'
          }`}
        />
      </button>
    ))}
  </div>
);

export const FeedbackTagChips: React.FC<{
  options: string[];
  selected: string[];
  onToggle: (tag: string) => void;
}> = ({ options, selected, onToggle }) => (
  <div className="flex flex-wrap justify-center gap-2">
    {options.map((tag) => {
      const active = selected.indexOf(tag) !== -1;
      return (
        <button
          key={tag}
          type="button"
          onClick={() => onToggle(tag)}
          className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
            active
              ? 'bg-amber-soft border-amber-warm text-charcoal ring-1 ring-amber-warm'
              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-mint/60'
          }`}
        >
          {tag}
        </button>
      );
    })}
  </div>
);

// --- Pagination ---
export const PaginationControls: React.FC<{
  page: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (nextPage: number) => void;
}> = ({ page, totalItems, pageSize, onPageChange }) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between pt-3 text-xs text-slate-600">
      <span>
        Page {page} of {totalPages} ({totalItems} records)
      </span>
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};
