import { useAppStore } from '../../store/useAppStore';

export function Header() {
  const { calendarYear, setProductionCalendar, clearData } = useAppStore();
  
  const handleReset = () => {
    if (confirm('Сбросить все данные?')) {
      clearData();
      // Календарь не сбрасываем — он полезен
    }
  };

  return (
    <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">🗓️ OASBP Calendar</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Планирование удалённой работы • {calendarYear}
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <select 
            className="input w-24 py-1"
            value={calendarYear}
            onChange={(e) => {
              const year = parseInt(e.target.value);
              // Сбрасываем календарь при смене года
              setProductionCalendar({}, year);
            }}
          >
            {[2024, 2025, 2026].map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          
          <button 
            className="btn-outline text-sm py-1 px-3"
            onClick={handleReset}
          >
            Сброс
          </button>
        </div>
      </div>
    </header>
  );
}