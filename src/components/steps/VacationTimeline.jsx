import { useMemo } from 'react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

export function VacationTimeline({ data, month, year }) {
  const { days, periods } = data;
  
  // Группируем периоды по сотрудникам
  const employeePeriods = useMemo(() => {
    const map = new Map();
    periods.forEach(p => {
      if (!map.has(p.empId)) map.set(p.empId, []);
      map.get(p.empId).push(p);
    });
    return map;
  }, [periods]);

  if (!days.length) {
    return <div className="text-center py-8 text-gray-500">Нет данных для отображения</div>;
  }

  const dayWidth = 32; // px на день
  const rowHeight = 40;
  const headerHeight = 50;

  return (
    <div className="overflow-x-auto">
      <div 
        className="relative border rounded-lg"
        style={{ 
          width: days.length * dayWidth + 150, // + место для имён
          minHeight: headerHeight + employeePeriods.size * rowHeight + 20 
        }}
      >
        {/* Шапка с датами */}
        <div 
          className="sticky top-0 bg-gray-50 dark:bg-gray-800 border-b flex z-10"
          style={{ height: headerHeight, left: 0, width: '100%' }}
        >
          {/* Пустой угол */}
          <div className="sticky left-0 bg-inherit z-20 flex items-center px-3 font-medium text-sm min-w-[140px] border-r">
            Сотрудник
          </div>
          
          {/* Дни */}
          <div className="flex">
            {days.map((day, idx) => (
              <div 
                key={idx}
                className={`flex flex-col items-center justify-center text-xs border-r
                  ${!day.isWorking ? 'bg-red-50 dark:bg-red-900/20 text-red-600' : ''}
                  ${day.isWeekend && day.isWorking ? 'bg-gray-50 dark:bg-gray-800' : ''}
                `}
                style={{ width: dayWidth }}
                title={format(day.date, 'dd MMMM yyyy', { locale: ru })}
              >
                <span>{day.label}</span>
                <span className="text-[10px] text-gray-400">
                  {format(day.date, 'EEE', { locale: ru }).slice(0, 2)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Строки сотрудников */}
        {Array.from(employeePeriods.entries()).map(([empId, empPeriods], rowIdx) => {
          const empName = empPeriods[0]?.empName || 'Сотрудник';
          
          return (
            <div 
              key={empId} 
              className="flex items-center border-b hover:bg-gray-50 dark:hover:bg-gray-800/50"
              style={{ height: rowHeight }}
            >
              {/* Имя */}
              <div 
                className="sticky left-0 bg-inherit z-10 px-3 text-sm font-medium truncate border-r min-w-[140px]"
                title={empName}
              >
                {empName}
              </div>
              
              {/* Периоды */}
              <div className="flex relative flex-1">
                {/* Фон дней */}
                {days.map((day, idx) => (
                  <div 
                    key={idx}
                    className={`border-r ${!day.isWorking ? 'bg-red-50/50 dark:bg-red-900/10' : ''}`}
                    style={{ width: dayWidth }}
                  />
                ))}
                
                {/* Периоды удалёнки */}
                {empPeriods.map((period, pIdx) => {
                  const startIdx = days.findIndex(d => 
                    d.date.getTime() === period.start.getTime()
                  );
                  const endIdx = days.findIndex(d => 
                    d.date.getTime() === period.end.getTime()
                  );
                  
                  if (startIdx === -1 || endIdx === -1) return null;
                  
                  return (
                    <div
                      key={pIdx}
                      className="absolute top-1 bottom-1 bg-primary/80 hover:bg-primary rounded cursor-pointer"
                      style={{
                        left: startIdx * dayWidth + 1,
                        width: (endIdx - startIdx + 1) * dayWidth - 2,
                      }}
                      title={`${period.empName}: ${period.days} дней`}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Легенда */}
      <div className="flex gap-4 mt-3 text-xs text-gray-600 dark:text-gray-400">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 bg-primary rounded" /> Удалённая работа
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 bg-red-100 dark:bg-red-900/30 rounded" /> Выходной/праздник
        </span>
      </div>
    </div>
  );
}