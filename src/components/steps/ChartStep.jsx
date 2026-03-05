import { useMemo } from 'react';
import { useScheduleLogic } from '../../hooks/useScheduleLogic';
import { useAppStore } from '../../store/useAppStore';
import { VacationTimeline } from '../chart/VacationTimeline';
import { VirtualTable } from '../ui/VirtualTable';
import { formatDateKey } from '../../lib/utils';

const SCHEDULE_COLUMNS = [
  { header: 'Сотрудник', accessor: 'empName', flex: 1 },
  { header: 'Период', accessor: 'period', width: '200px', render: (row) => 
    `${row.start.toLocaleDateString('ru-RU')} — ${row.end.toLocaleDateString('ru-RU')}` 
  },
  { header: 'Дней', accessor: 'days', width: '80px', className: 'text-center font-medium' },
];

export function ChartStep({ month }) {
  const { calendarYear, productionCalendar, employees, absences } = useAppStore();
  
  const { schedule } = useScheduleLogic({
    year: calendarYear,
    month,
    employees,
    absences,
    calendar: productionCalendar,
  });

  // Подготовка данных для графика
  const timelineData = useMemo(() => {
    if (!productionCalendar) return { days: [], periods: [] };
    
    const firstDay = new Date(calendarYear, month - 1, 1);
    const lastDay = new Date(calendarYear, month, 0);
    const days = [];
    
    for (let d = new Date(firstDay); d <= lastDay; d.setDate(d.getDate() + 1)) {
      const key = formatDateKey(d);
      const cal = productionCalendar[key];
      days.push({
        date: new Date(d),
        isWorking: cal?.isWorking ?? false,
        label: d.getDate(),
        isWeekend: d.getDay() === 0 || d.getDay() === 6,
      });
    }
    
    return { days, periods: schedule };
  }, [calendarYear, month, productionCalendar, schedule]);

  return (
    <div className="space-y-6">
      {/* График */}
      <div className="card">
        <h4 className="font-medium mb-4">📊 График удалённой работы</h4>
        <VacationTimeline 
          data={timelineData}
          month={month}
          year={calendarYear}
        />
      </div>

      {/* Таблица результатов */}
      {schedule.length > 0 && (
        <div className="card">
          <h4 className="font-medium mb-3">📋 Детализация</h4>
          <VirtualTable 
            rows={schedule} 
            columns={SCHEDULE_COLUMNS}
            containerHeight={400}
          />
          <div className="mt-3 text-sm text-gray-600 dark:text-gray-400">
            Всего периодов: {schedule.length}
          </div>
        </div>
      )}

      {schedule.length === 0 && employees.length > 0 && (
        <Alert variant="warning">
          ⚠️ Не найдено подходящих дней для удалённой работы.
          Проверьте предпочтительные дни сотрудников и график отсутствий.
        </Alert>
      )}
    </div>
  );
}