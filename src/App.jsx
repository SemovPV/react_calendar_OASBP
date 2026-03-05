import { useState } from 'react';
import { Header } from './components/layout/Header';
import { ProgressBar } from './components/layout/ProgressBar';
import { CalendarStep } from './components/steps/CalendarStep';
import { DataStep } from './components/steps/DataStep';
import { ChartStep } from './components/steps/ChartStep';
import { useAppStore } from './store/useAppStore';

function App() {
  const { 
    currentStep, 
    currentStep: step,
    setCurrentStep,
    nextStep, 
    prevStep,
    calendarYear,
    productionCalendar,
    setProductionCalendar,
    employees,
    absences,
  } = useAppStore();
  
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);

  const handleCalendarLoaded = (calendar) => {
    setProductionCalendar(calendar, calendarYear);
    // Авто-переход к шагу 2 после успешной загрузки
    if (step === 1 && calendar) {
      setTimeout(() => nextStep(), 500);
    }
  };

  const canGoNext = () => {
    if (step === 1) return Object.keys(productionCalendar).length > 0;
    if (step === 2) return employees.length > 0;
    return true;
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        <ProgressBar />
        
        {/* Шаг 1: Календарь */}
        {currentStep === 1 && (
          <CalendarStep 
            year={calendarYear} 
            onCalendarLoaded={handleCalendarLoaded} 
          />
        )}
        
        {/* Шаг 2: Данные */}
        {currentStep === 2 && <DataStep />}
        
        {/* Шаг 3: График */}
        {currentStep === 3 && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <label className="text-sm font-medium">Месяц:</label>
              <select 
                className="input w-40"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                  <option key={m} value={m}>
                    {new Date(2000, m - 1, 1).toLocaleString('ru-RU', { month: 'long' })}
                  </option>
                ))}
              </select>
            </div>
            <ChartStep month={selectedMonth} />
          </div>
        )}
      </main>
      
      {/* Навигация */}
      <footer className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 sticky bottom-0 z-20">
        <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between">
          <button 
            className="btn-outline"
            onClick={prevStep}
            disabled={currentStep === 1}
          >
            ← Назад
          </button>
          
          {currentStep < 3 ? (
            <button 
              className="btn"
              onClick={nextStep}
              disabled={!canGoNext()}
            >
              Далее →
            </button>
          ) : (
            <button 
              className="btn bg-green-600 hover:bg-green-700"
              onClick={() => {
                // Экспорт в CSV/Excel можно добавить здесь
                alert('✅ График сформирован! Данные сохранены в браузере.');
              }}
            >
              💾 Сохранить результат
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}

export default App;