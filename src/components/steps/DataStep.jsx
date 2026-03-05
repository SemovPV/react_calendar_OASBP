import { useState, useMemo } from 'react';
import { FileDropzone } from '../ui/FileDropzone';
import { VirtualTable } from '../ui/VirtualTable';
import { Alert } from '../ui/Alert';
import { parseEmployeesFromExcel, parseAbsencesFromExcel } from '../../lib/excelParser';
import { useAppStore } from '../../store/useAppStore';

const EMPLOYEE_COLUMNS = [
  { header: '№', accessor: 'index', width: '50px', render: (_, idx) => idx + 1 },
  { header: 'ФИО', accessor: 'name', flex: 1 },
  { header: 'Отдел', accessor: 'department', width: '150px' },
  { header: 'Дни', accessor: 'remoteDays', width: '120px', render: (row) => row.remoteDays.join(', ').toUpperCase() },
];

const ABSENCE_COLUMNS = [
  { header: 'Сотрудник', accessor: 'empName', flex: 1 },
  { header: 'Тип', accessor: 'type', width: '150px' },
  { header: 'Начало', accessor: 'start', width: '120px', render: (row) => row.start.toLocaleDateString('ru-RU') },
  { header: 'Окончание', accessor: 'end', width: '120px', render: (row) => row.end.toLocaleDateString('ru-RU') },
];

export function DataStep() {
  const { employees, absences, setEmployees, setAbsences } = useAppStore();
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleEmployeesFile = async (file) => {
    setLoading(true);
    setError(null);
    try {
      const data = await parseEmployeesFromExcel(file);
      setEmployees(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAbsencesFile = async (file) => {
    setLoading(true);
    setError(null);
    try {
      const data = await parseAbsencesFromExcel(file);
      setAbsences(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 🔥 Показываем ВСЕХ сотрудников и отсутствия (без slice!)
  const employeeRows = useMemo(() => employees, [employees]);
  const absenceRows = useMemo(() => absences, [absences]);

  return (
    <div className="space-y-6">
      {/* Загрузка сотрудников */}
      <div className="card">
        <h4 className="font-medium mb-3">👥 Сотрудники</h4>
        <FileDropzone 
          onFileSelect={handleEmployeesFile}
          label="Загрузить список сотрудников (.xlsx)"
        />
        
        {employeeRows.length > 0 && (
          <div className="mt-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Загружено: {employeeRows.length}
              </span>
            </div>
            <VirtualTable 
              rows={employeeRows} 
              columns={EMPLOYEE_COLUMNS}
              containerHeight={300}
            />
          </div>
        )}
      </div>

      {/* Загрузка отсутствий */}
      <div className="card">
        <h4 className="font-medium mb-3">📅 Отпуска и больничные</h4>
        <FileDropzone 
          onFileSelect={handleAbsencesFile}
          accept=".xlsx,.xls"
          label="Загрузить график отсутствий (.xlsx)"
        />
        
        {absenceRows.length > 0 && (
          <div className="mt-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Записей: {absenceRows.length}
              </span>
            </div>
            <VirtualTable 
              rows={absenceRows} 
              columns={ABSENCE_COLUMNS}
              containerHeight={300}
            />
          </div>
        )}
      </div>

      {error && <Alert variant="error">{error}</Alert>}
      {loading && <Alert variant="info"><Spinner>Обработка файла...</Spinner></Alert>}
    </div>
  );
}