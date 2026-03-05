import { formatDateKey } from './utils';

/**
 * Парсит HTML с consultant.ru в объект календаря
 * @param {string} html - HTML-код страницы
 * @param {number} year - Год календаря
 * @returns {Record<string, import('../types').CalendarDay>}
 */
export function parseCalendarFromHTML(html, year) {
  if (!html || !html.includes('table.cal')) {
    throw new Error('Неверный формат HTML: отсутствует таблица календаря');
  }
  
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const table = doc.querySelector('table.cal');
  
  if (!table) {
    throw new Error('Таблица календаря не найдена');
  }
  
  const calendar = {};
  const rows = table.querySelectorAll('tr');
  
  for (const row of rows) {
    const cells = row.querySelectorAll('td, th');
    if (cells.length < 2) continue;
    
    // Первая ячейка - день месяца
    const dayCell = cells[0];
    const dayText = dayCell.textContent.trim();
    const day = parseInt(dayText);
    if (isNaN(day) || day < 1 || day > 31) continue;
    
    // Определяем месяц из заголовка таблицы или контекста
    // consultant.ru обычно имеет структуру: месяц в caption или отдельной строке
    const monthRow = row.previousElementSibling;
    let month = 0;
    
    if (monthRow?.querySelector('th[colspan]')) {
      const monthText = monthRow.querySelector('th').textContent;
      const monthMatch = monthText.match(/(\d{1,2})/);
      if (monthMatch) month = parseInt(monthMatch[1]);
    }
    
    if (!month) continue;
    
    // Вторая ячейка - информация о дне
    const infoCell = cells[1];
    const infoText = infoCell.textContent.trim().toLowerCase();
    
    // Определяем рабочий день
    const isWorking = !infoText.includes('в') && 
                     !infoText.includes('п') && 
                     !infoCell.className.includes('weekend') &&
                     !infoCell.className.includes('holiday');
    
    const date = new Date(year, month - 1, day);
    const key = formatDateKey(date);
    
    calendar[key] = {
      day,
      month,
      year,
      isWorking,
      label: infoText,
      color: infoCell.className.includes('red') ? 'red' : 
             infoCell.className.includes('green') ? 'green' : null
    };
  }
  
  return calendar;
}

/**
 * Проверяет, является ли дата рабочим днём по производственному календарю
 * @param {Date} date 
 * @param {Record<string, import('../types').CalendarDay>} calendar 
 * @returns {boolean}
 */
export function isWorkingDay(date, calendar) {
  const key = formatDateKey(date);
  return calendar[key]?.isWorking ?? false;
}