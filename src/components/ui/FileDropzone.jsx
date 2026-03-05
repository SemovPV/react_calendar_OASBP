import { useCallback } from 'react';
import { cn } from '../../lib/utils';

export function FileDropzone({ onFileSelect, accept = '.xlsx,.xls', label, className = '' }) {
  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const file = e.dataTransfer.files?.[0];
    if (file) onFileSelect?.(file);
  }, [onFileSelect]);

  const handleChange = useCallback((e) => {
    const file = e.target.files?.[0];
    if (file) onFileSelect?.(file);
  }, [onFileSelect]);

  return (
    <label className={cn(
      'flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-colors',
      'border-gray-300 hover:border-primary hover:bg-blue-50/50 dark:border-gray-600 dark:hover:bg-blue-900/20',
      className
    )}>
      <div className="flex flex-col items-center gap-2">
        <span className="text-2xl">📁</span>
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {label || 'Перетащите файл или нажмите для выбора'}
        </span>
        <span className="text-xs text-gray-400">{accept}</span>
      </div>
      <input 
        type="file" 
        className="hidden" 
        accept={accept}
        onChange={handleChange}
      />
    </label>
  );
}