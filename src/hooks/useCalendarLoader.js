import { useState, useEffect, useCallback } from 'react';
import { parseCalendarFromHTML } from '../lib/parser';

const CALENDAR_CACHE_PREFIX = 'calendar_';
const CONSULTANT_URL = (year) => 
  `https://www.consultant.ru/law/ref/calendar/proizvodstvennye/${year}/`;

// Прокси для обхода CORS (можно заменить на свой)
const PROXY_URL = 'https://api.allorigins.win/raw?url=';

export function useCalendarLoader(year) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [calendar, setCalendar] = useState(null);

  const loadFromCache = useCallback((y) => {
    try {
      const cached = localStorage.getItem(CALENDAR_CACHE_PREFIX + y);
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  }, []);

  const saveToCache = useCallback((y, data) => {
    try {
      localStorage.setItem(CALENDAR_CACHE_PREFIX + y, JSON.stringify(data));
    } catch (e) {
      console.warn('Failed to cache calendar:', e);
    }
  }, []);

  const fetchCalendar = useCallback(async (y, signal) => {
    const url = PROXY_URL + encodeURIComponent(CONSULTANT_URL(y));
    
    const response = await fetch(url, { 
      signal,
      headers: { 'Accept': 'text/html' }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const html = await response.text();
    
    // Валидация: должна быть таблица с классом cal
    if (!html.includes('table.cal') && !html.includes('class="cal"')) {
      throw new Error('Неверный формат страницы consultant.ru');
    }
    
    return parseCalendarFromHTML(html, y);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const load = async () => {
      // 1. Пробуем кэш
      const cached = loadFromCache(year);
      if (cached && !cancelled) {
        setCalendar(cached);
        setLoading(false);
        return;
      }

      // 2. Загружаем с сервера
      try {
        setLoading(true);
        setError(null);
        
        const data = await fetchCalendar(year, controller.signal);
        
        if (!cancelled) {
          setCalendar(data);
          saveToCache(year, data);
          setError(null);
        }
      } catch (err) {
        if (!cancelled && err.name !== 'AbortError') {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [year, loadFromCache, saveToCache, fetchCalendar]);

  const setManualCalendar = useCallback((html) => {
    try {
      const parsed = parseCalendarFromHTML(html, year);
      setCalendar(parsed);
      saveToCache(year, parsed);
      setError(null);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }, [year, saveToCache]);

  return {
    calendar,
    loading,
    error,
    setManualCalendar,
    retry: () => {
      setError(null);
      // Перезапустит эффект при изменении зависимости
    },
  };
}