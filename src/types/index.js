/**
 * @typedef {Object} CalendarDay
 * @property {number} day
 * @property {boolean} isWorking
 * @property {string} [label]
 * @property {string} [color]
 */

/**
 * @typedef {Object} Employee
 * @property {string} id
 * @property {string} name
 * @property {string} department
 * @property {string[]} remoteDays
 */

/**
 * @typedef {Object} Absence
 * @property {string} id
 * @property {string} empId
 * @property {Date} start
 * @property {Date} end
 * @property {string} type
 */

/**
 * @typedef {Object} RemotePeriod
 * @property {string} empId
 * @property {string} empName
 * @property {Date} start
 * @property {Date} end
 * @property {number} days
 */

export const ABSENCE_TYPES = {
  VACATION: 'Отпуск',
  SICK: 'Больничный',
  REMOTE_SICK: 'Больничный удаленно',
  BUSINESS_TRIP: 'Командировка',
};