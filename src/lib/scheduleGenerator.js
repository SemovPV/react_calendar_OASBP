import { formatDateKey, getDayNameRu, groupConsecutiveDates, calculateDaysCount } from './utils';
import { isWorkingDay } from './parser';

/**
 * Генерирует график удалённой работы с учётом:
 * - Производственного календаря (только рабочие дни)
 * - Обычных отпусков/больничных (исключаются)
 * - "Больничный удаленно" (учитывается как работа из дома)
 * - Предпочтительных дней сотрудника
 * 
 * @param {Object} params
 * @param {number} params.year
 * @param {number} params.month
 * @param {import('../types').Employee[]} params.employees
 * @param {import('../types').Absence[]} params.absences
 * @param {Record<string, import('../types').CalendarDay>} params.calendar
 * @returns {import('../types').RemotePeriod[]}
 */
export function generateRemoteSchedule({ year, month, employees, absences, calendar }) {
  const result = [];
  const firstDay = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0);
  
  // Индекс отсутствий по сотруднику для O(1) доступа
  const absenceIndex = new Map();
  absences.forEach(a => {
    if (!a.empId) return;
    if (!absenceIndex.has(a.empId)) absenceIndex.set(a.empId, []);
    absenceIndex.get(a.empId).push(a);
  });

  employees.forEach(emp => {
    const empAbsences = absenceIndex.get(emp.id) || [];
    const preferredDays = emp.remoteDays.map(d => d.toLowerCase());
    const eligibleDates = [];
    
    // Перебираем все дни месяца
    for (let date = new Date(firstDay); date <= lastDay; date.setDate(date.getDate() + 1)) {
      const calDay = calendar[formatDateKey(date)];
      
      // 🔥 1. Пропускаем нерабочие дни по производственному календарю
      if (!calDay?.isWorking) continue;
      
      // 🔥 2. Проверяем обычные отсутствия (отпуск, больничный, командировка)
      const regularAbsence = empAbsences.find(a => 
        date >= a.start && date <= a.end && 
        !a.type.toLowerCase().includes('удаленно') &&
        !a.type.toLowerCase().includes('remote')
      );
      if (regularAbsence) continue;
      
      // 🔥 3. Проверяем "больничный удаленно" — можно работать из дома
      const isRemoteSick = empAbsences.some(a => 
        date >= a.start && date <= a.end && 
        (a.type.toLowerCase().includes('удаленно') || a.type.toLowerCase().includes('remote'))
      );
      
      // 🔥 4. Проверяем предпочтительные дни
      const dayName = getDayNameRu(date).toLowerCase();
      const isPreferred = preferredDays.some(day => dayName.includes(day));
      
      // Добавляем дату, если: предпочтительный день ИЛИ больничный удаленно
      if (isPreferred || isRemoteSick) {
        eligibleDates.push(new Date(date));
      }
    }
    
    // Группируем последовательные даты в периоды
    if (eligibleDates.length > 0) {
      const groups = groupConsecutiveDates(eligibleDates);
      groups.forEach(group => {
        result.push({
          empId: emp.id,
          empName: emp.name,
          department: emp.department,
          start: group.start,
          end: group.end,
          days: calculateDaysCount(group.start, group.end),
        });
      });
    }
  });
  
  // Сортируем по дате начала, затем по имени
  return result.sort((a, b) => a.start - b.start || a.empName.localeCompare(b.empName));
}