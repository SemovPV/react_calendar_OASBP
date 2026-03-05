import { cn } from '../../lib/utils';

export function Alert({ variant = 'info', children, className = '', onDismiss }) {
  const variants = {
    info: 'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-200',
    success: 'bg-green-50 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-200',
    warning: 'bg-yellow-50 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-200',
    error: 'bg-red-50 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-200',
  };

  return (
    <div className={cn('p-4 rounded-lg border', variants[variant], className)}>
      <div className="flex items-start gap-3">
        <div className="flex-1">{children}</div>
        {onDismiss && (
          <button 
            onClick={onDismiss}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}