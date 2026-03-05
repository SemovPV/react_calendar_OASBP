import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * @typedef {import('../types').CalendarDay} CalendarDay
 * @typedef {import('../types').Employee} Employee
 * @typedef {import('../types').Absence} Absence
 * @typedef {import('../types').RemotePeriod} RemotePeriod
 */

export const useAppStore = create(
  persist(
    (set, get) => ({
      // Навигация
      currentStep: 1,
      setCurrentStep: (step) => set({ currentStep: step }),
      
      // Календарь
      calendarYear: new Date().getFullYear(),
      productionCalendar: {},
      setProductionCalendar: (calendar, year) => 
        set({ productionCalendar: calendar, calendarYear: year }),
      
      // Данные
      employees: [],
      absences: [],
      setEmployees: (employees) => set({ employees }),
      setAbsences: (absences) => set({ absences }),
      clearData: () => set({ employees: [], absences: [] }),
      
      // Результат
      remoteSchedule: [],
      setRemoteSchedule: (schedule) => set({ remoteSchedule: schedule }),
      
      // UI
      isLoading: false,
      setIsLoading: (loading) => set({ isLoading: loading }),
      error: null,
      setError: (error) => set({ error }),
      clearError: () => set({ error: null }),
      
      // Вспомогательные методы
      progress: () => {
        const { currentStep } = get();
        return Math.round((currentStep / 3) * 100);
      },
      
      nextStep: () => set((state) => ({ 
        currentStep: Math.min(state.currentStep + 1, 3) 
      })),
      
      prevStep: () => set((state) => ({ 
        currentStep: Math.max(state.currentStep - 1, 1) 
      })),
    }),
    {
      name: 'oasbp-storage',
      partialize: (state) => ({
        productionCalendar: state.productionCalendar,
        calendarYear: state.calendarYear,
        employees: state.employees,
        absences: state.absences,
        remoteSchedule: state.remoteSchedule,
      }),
    }
  )
);