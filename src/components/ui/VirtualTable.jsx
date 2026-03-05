import { useRef, useMemo } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';

export function VirtualTable({ rows, columns, rowHeight = 48, containerHeight = 400, className = '' }) {
  const parentRef = useRef();
  
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => rowHeight,
    overscan: 5,
  });

  const virtualRows = virtualizer.getVirtualItems();
  const totalSize = virtualizer.getTotalSize();

  if (!rows.length) {
    return (
      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
        Нет данных для отображения
      </div>
    );
  }

  return (
    <div 
      ref={parentRef} 
      className={`overflow-auto border rounded-lg ${className}`}
      style={{ height: containerHeight }}
    >
      <div style={{ height: totalSize, position: 'relative', width: '100%' }}>
        {virtualRows.map((virtualRow) => {
          const row = rows[virtualRow.index];
          return (
            <div
              key={virtualRow.index}
              className="flex border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50"
              style={{
                position: 'absolute',
                top: virtualRow.start,
                left: 0,
                width: '100%',
                height: rowHeight,
              }}
            >
              {columns.map((col, idx) => (
                <div 
                  key={idx}
                  className={`px-3 py-2 text-sm ${col.className || ''}`}
                  style={{ width: col.width, flex: col.flex ? 1 : undefined }}
                >
                  {col.render ? col.render(row, virtualRow.index) : row[col.accessor]}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}