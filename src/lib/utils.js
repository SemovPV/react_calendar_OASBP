import { format, parse, isValid } from 'date-fns';
import { ru } from 'date-fns/locale';

export const formatDateKey = (date) => format(date, 'yyyy-MM-dd');

export const parseDate = (value) => {
  if (value instanceof Date) return value;
  if (typeof value === 'string') {
    // Пробуем разные форматы
    const formats = ['dd.MM.yyyy', 'yyyy-MM-dd', 'dd/MM/yyyy'];
    for (const fmt of formats) {
      const parsed = parse(value, fmt, new Date());
      if (isValid(parsed)) return parsed;
    }
  }
  return null;
};

export const getDayNameRu = (date) => {
  return format(date, 'EEEE', { locale: ru });
};

export const cn = (...classes) => classes.filter(Boolean).join(' ');

export const debounce = (func, wait) => {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
  };
};

export const groupConsecutiveDates = (dates) => {
  if (!dates.length) return [];
  
  const sorted = [...dates].sort((a, b) => a - b);
  const groups = [];
  let currentGroup = { start: sorted[0], end: sorted[0] };
  
  for (let i = 1; i < sorted.length; i++) {
    const diff = (sorted[i] - currentGroup.end) / (1000 * 60 * 60 * 24);
    if (diff <= 1) {
      currentGroup.end = sorted[i];
    } else {
      groups.push({ ...currentGroup });
      currentGroup = { start: sorted[i], end: sorted[i] };
    }
  }
  groups.push(currentGroup);
  
  return groups;
};

export const calculateDaysCount = (start, end) => {
  return Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
};