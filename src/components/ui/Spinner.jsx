export function Spinner({ children, className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      {children && <span className="text-sm text-gray-600 dark:text-gray-400">{children}</span>}
    </div>
  );
}