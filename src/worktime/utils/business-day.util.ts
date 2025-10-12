import { isSameDay, isWeekend } from 'date-fns'
import { WORKTIME } from './constants'
import { HolidaysService } from '../../common/holidays/holidays.service'

/**
 * Verifica si una fecha es un festivo nacional colombiano.
 */
export async function isHoliday(
  date: Date,
  holidaysService: HolidaysService,
): Promise<boolean> {
  const year = date.getFullYear()
  const holidays = await holidaysService.getHolidaysForYear(year)
  return holidays.some((holiday) => isSameDay(new Date(holiday), date))
}

/**
 * Verifica si una fecha es un día hábil (lunes a viernes, no festivo).
 */
export async function isBusinessDay(
  date: Date,
  holidaysService: HolidaysService,
): Promise<boolean> {
  return !isWeekend(date) && !(await isHoliday(date, holidaysService))
}

/** Verifica si la hora está dentro del horario laboral */
export function isWithinWorkHoursLocal(date: Date): boolean {
  const hour = date.getHours()
  const minute = date.getMinutes()
  const { startHour, lunchStart, lunchEnd, endHour } = WORKTIME

  // [8:00 - 12:00)
  if (
    hour >= startHour &&
    (hour < lunchStart || (hour === lunchStart && minute === 0))
  )
    return true

  // [13:00 - 17:00)
  if (
    hour >= lunchEnd &&
    (hour < endHour || (hour === endHour && minute === 0))
  )
    return true

  return false
}

export function isSameBusinessDay(a: Date, b: Date): boolean {
  return isSameDay(a, b)
}
