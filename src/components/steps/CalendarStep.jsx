import { useState } from 'react';
import { useCalendarLoader } from '../../hooks/useCalendarLoader';
import { Modal } from '../ui/Modal';
import { Spinner } from '../ui/Spinner';
import { Alert } from '../ui/Alert';

export function CalendarStep({ year, onCalendarLoaded }) {
  const { calendar, loading, error, setManualCalendar } = useCalendarLoader(year);
  const [showManualModal, setShowManualModal] = useState(false);
  const [manualHtml, setManualHtml] = useState('');

  // 🔥 Авто-показ модалки при ошибке загрузки
  if (error && !showManualModal && !loading) {
    setShowManualModal(true);
  }

  // Уведомляем родителя о загрузке
  if (calendar && onCalendarLoaded) {
    onCalendarLoaded(calendar);
  }

  const handleManualSubmit = () => {
    const success = setManualCalendar(manualHtml);
    if (success) {
      setShowManualModal(false);
      setManualHtml('');
    }
  };

  return (
    <div className="space-y-4">
      {/* Статус загрузки */}
      {loading && (
        <Alert variant="info">
          <Spinner>🔄 Загрузка производственного календаря на {year} год...</Spinner>
        </Alert>
      )}
      
      {error && !showManualModal && (
        <Alert variant="warning" onDismiss={() => setShowManualModal(true)}>
          ⚠️ Не удалось загрузить календарь автоматически: {error}
          <br />
          <button 
            className="mt-2 text-primary hover:underline"
            onClick={() => setShowManualModal(true)}
          >
            Ввести HTML-код вручную →
          </button>
        </Alert>
      )}

      {/* Превью календаря */}
      {calendar && (
        <div className="card">
          <h4 className="font-medium mb-2">✅ Календарь загружен</h4>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Рабочих дней: {Object.values(calendar).filter(d => d.isWorking).length}
          </div>
        </div>
      )}

      {/* Модалка ручного ввода */}
      <Modal 
        isOpen={showManualModal} 
        onClose={() => setShowManualModal(false)}
        title="📋 Ручной ввод календаря"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Скопируйте HTML-код со страницы{' '}
            <a 
              href={`https://www.consultant.ru/law/ref/calendar/proizvodstvennye/${year}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              consultant.ru
            </a>{' '}
            и вставьте ниже:
          </p>
          
          <textarea
            className="input font-mono text-xs h-48"
            placeholder="&lt;table class=&quot;cal&quot;&gt;..."
            value={manualHtml}
            onChange={(e) => setManualHtml(e.target.value)}
          />
          
          <div className="flex justify-end gap-2">
            <button className="btn-outline" onClick={() => setShowManualModal(false)}>
              Отмена
            </button>
            <button 
              className="btn" 
              onClick={handleManualSubmit}
              disabled={!manualHtml.trim()}
            >
              Обработать
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}