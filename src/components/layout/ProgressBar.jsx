import { useAppStore } from '../../store/useAppStore';

export function ProgressBar() {
  const { currentStep, progress } = useAppStore();
  
  const steps = [
    { num: 1, label: 'Календарь' },
    { num: 2, label: 'Данные' },
    { num: 3, label: 'График' },
  ];

  return (
    <div className="mb-6">
      {/* Прогресс-бар */}
      <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mb-4">
        <div 
          className="h-full bg-primary transition-all duration-300"
          style={{ width: `${progress()}%` }}
        />
      </div>
      
      {/* Шаги */}
      <div className="flex justify-between">
        {steps.map(step => (
          <div 
            key={step.num}
            className={`flex flex-col items-center gap-1 ${
              currentStep >= step.num 
                ? 'text-primary' 
                : 'text-gray-400 dark:text-gray-600'
            }`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium border-2
              ${currentStep >= step.num 
                ? 'border-primary bg-primary text-white' 
                : 'border-gray-300 dark:border-gray-600'
              }`}
            >
              {step.num}
            </div>
            <span className="text-xs font-medium">{step.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}