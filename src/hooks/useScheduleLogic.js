import { useMemo } from 'react';
import { generateRemoteSchedule } from '../lib/scheduleGenerator';
import { linkAbsencesToEmployees } from '../lib/excelParser';

export function useScheduleLogic({ year, month, employees, absences, calendar }) {
  return useMemo(() => {
    if (!calendar || !employees?.length) {
      return { schedule: [], linkedAbsences: [] };
    }

    // Связываем отсутствия с сотрудниками
    const linkedAbsences = linkAbsencesToEmployees(employees, absences);
    
    // Генерируем график
    const schedule = generateRemoteSchedule({
      year,
      month,
      employees,
      absences: linkedAbsences,
      calendar,
    });

    return { schedule, linkedAbsences };
  }, [year, month, employees, absences, calendar]);
}