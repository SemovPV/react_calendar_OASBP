import * as XLSX from 'xlsx';
import { parseDate } from './utils';

export function parseEmployeesFromExcel(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array', cellDates: true });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });
        
        // Ищем заголовки
        const headers = rows[0]?.map(h => String(h).toLowerCase().trim()) || [];
        const nameIdx = headers.findIndex(h => h.includes('фио') || h.includes('сотрудник') || h === 'name');
        const deptIdx = headers.findIndex(h => h.includes('отдел') || h === 'department');
        const daysIdx = headers.findIndex(h => h.includes('день') || h.includes('remote'));
        
        if (nameIdx === -1) {
          throw new Error('Не найдена колонка с именем сотрудника');
        }
        
        const employees = [];
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          if (!row[nameIdx]) continue;
          
          const remoteDaysRaw = row[daysIdx] || 'пн,вт,ср,чт,пт';
          const remoteDays = String(remoteDaysRaw)
            .split(/[,\s;]+/)
            .map(d => d.trim().toLowerCase())
            .filter(d => d);
          
          employees.push({
            id: `emp_${i}_${Date.now()}`,
            name: String(row[nameIdx]).trim(),
            department: deptIdx >= 0 ? String(row[deptIdx] || '').trim() : 'Общий',
            remoteDays: remoteDays.length ? remoteDays : ['пн', 'вт', 'ср', 'чт', 'пт'],
          });
        }
        
        resolve(employees);
      } catch (error) {
        reject(new Error(`Ошибка парсинга Excel: ${error.message}`));
      }
    };
    
    reader.onerror = () => reject(new Error('Ошибка чтения файла'));
    reader.readAsArrayBuffer(file);
  });
}

export function parseAbsencesFromExcel(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array', cellDates: true });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });
        
        const headers = rows[0]?.map(h => String(h).toLowerCase().trim()) || [];
        const nameIdx = headers.findIndex(h => h.includes('фио') || h.includes('сотрудник'));
        const startIdx = headers.findIndex(h => h.includes('нач') || h.includes('start'));
        const endIdx = headers.findIndex(h => h.includes('кон') || h.includes('end'));
        const typeIdx = headers.findIndex(h => h.includes('тип') || h.includes('type'));
        
        if (nameIdx === -1 || startIdx === -1) {
          throw new Error('Не найдены обязательные колонки');
        }
        
        const absences = [];
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          if (!row[nameIdx] || !row[startIdx]) continue;
          
          const startDate = parseDate(row[startIdx]);
          const endDate = row[endIdx] ? parseDate(row[endIdx]) : startDate;
          
          if (!startDate || !endDate) continue;
          
          absences.push({
            id: `abs_${i}_${Date.now()}`,
            empName: String(row[nameIdx]).trim(),
            empId: null, // Будет связан позже
            start: startDate,
            end: endDate,
            type: typeIdx >= 0 ? String(row[typeIdx] || 'Отпуск').trim() : 'Отпуск',
          });
        }
        
        resolve(absences);
      } catch (error) {
        reject(new Error(`Ошибка парсинга отсутствий: ${error.message}`));
      }
    };
    
    reader.onerror = () => reject(new Error('Ошибка чтения файла'));
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Связывает отсутствия с сотрудниками по имени
 */
export function linkAbsencesToEmployees(employees, absences) {
  const nameMap = new Map(
    employees.map(emp => [emp.name.toLowerCase(), emp.id])
  );
  
  return absences.map(abs => ({
    ...abs,
    empId: nameMap.get(abs.empName.toLowerCase()) || abs.empId,
  })).filter(abs => abs.empId); // Оставляем только связанные
}