import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from 'lucide-react';
import { ToastMessage } from '../types/project';

interface ToastNotificationProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastNotification: React.FC<ToastNotificationProps> = ({
  toasts,
  onDismiss,
}) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
    >
      {toasts.map((toast) => {
        const styles =
          toast.type === 'success'
            ? {
                icon: CheckCircle2,
                iconColor: 'text-emerald-600 dark:text-emerald-400',
                border: 'border-emerald-200 dark:border-emerald-800/80',
              }
            : toast.type === 'error'
              ? {
                  icon: AlertCircle,
                  iconColor: 'text-red-600 dark:text-red-400',
                  border: 'border-red-200 dark:border-red-800/80',
                }
              : toast.type === 'warning'
                ? {
                    icon: AlertTriangle,
                    iconColor: 'text-amber-600 dark:text-amber-400',
                    border: 'border-amber-200 dark:border-amber-800/80',
                  }
                : {
                    icon: Info,
                    iconColor: 'text-blue-600 dark:text-blue-400',
                    border: 'border-blue-200 dark:border-blue-800/80',
                  };

        const Icon = styles.icon;

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl bg-white dark:bg-slate-900 border ${styles.border} shadow-lg`}
          >
            <Icon className={`w-4.5 h-4.5 shrink-0 mt-0.5 ${styles.iconColor}`} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                {toast.title}
              </p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
