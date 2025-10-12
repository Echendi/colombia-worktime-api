import { HttpException, HttpStatus, Injectable } from '@nestjs/common'
import { fromZonedTime, toZonedTime } from 'date-fns-tz'
import { addHours, addDays, setHours, setMinutes, isWeekend, isSameDay, setSeconds } from 'date-fns'
import { WORKTIME } from './utils/constants'
import { HolidaysService } from '../common/holidays/holidays.service'

@Injectable()
export class WorktimeService {
    constructor(private readonly holidaysService: HolidaysService) { }

    async addWorktime(days: number = 0, hours: number = 0, date?: string): Promise<{ date: string }> {
        const timeZone = WORKTIME.timeZone

        let localStart: Date
        if (date) {
            const parsed = new Date(date)
            localStart = toZonedTime(parsed, timeZone)

        } else {
            const now = new Date()
            localStart = toZonedTime(now, timeZone)
        }

        localStart = await this.approximateBackToNearestWorkTime(localStart)
        
        localStart = await this.addBusinessDays(localStart, days)

        localStart = await this.addBusinessHours(localStart, hours)

        const utcDate = fromZonedTime(localStart, timeZone)
        return {date: utcDate.toISOString()}
    }

    private async approximateBackToNearestWorkTime(dateLocal: Date): Promise<Date> {
        // Si no es día laboral -> retroceder al último día laboral anterior y ubicar en fin de jornada
        let d = new Date(dateLocal)
        // Si la fecha es festiva -> comportamiento: aproximarse hacia atrás al día/ hora laboral más cercano.
        // Retroceder día por día hasta encontrar un business day y luego ubicar al fin de la jornada (17:00) si estaba fuera de horario
        let isHoliday = await this.holidaysService.isHoliday(d).catch(() => { throw new HttpException({ error: 'ServiceUnavailable', message: 'Could not fetch holidays' }, HttpStatus.SERVICE_UNAVAILABLE) })

        while (!(this.isBusinessDayLocal(d) && !isHoliday)) {
            d = addDays(d, -1)
            // ubicar al final de la jornada (17:00)
            d = setHours(setMinutes(setSeconds(d, 0), 0), WORKTIME.endHour)
            isHoliday = await this.holidaysService.isHoliday(d).catch(() => { throw new HttpException({ error: 'ServiceUnavailable', message: 'Could not fetch holidays' }, HttpStatus.SERVICE_UNAVAILABLE) })
        }

        // Ahora d es un día hábil si la hora original estaba fuera de horario, aproximarse hacia atrás:
        // Si hora >= endHour => ubicar en endHour
        // si la hora del input > endHour => ubicar en endHour de ese día
        const hour = dateLocal.getHours()
        if (hour >= WORKTIME.endHour) {
            d = setHours(setMinutes(setSeconds(d, 0), 0), WORKTIME.endHour)
            return d
        }

        // Si está en almuerzo (12:00-12:59) o antes de startHour -> ubicar en el último horario efectivo anterior
        if (hour >= WORKTIME.lunchStart && hour < WORKTIME.lunchEnd) {
            // aproximar hacia atrás al bloque de la mañana -- ubicar en lunchStart (12:00)
            // Pero la regla dice "aproximarse hacia atrás al día y/o hora laboral más cercano".
            // Interpretación: si está en almuerzo, retroceder al último instante laboral (12:00:00)
            const res = setHours(setMinutes(setSeconds(dateLocal, 0), 0), WORKTIME.lunchStart)
            return res
        }

        if (hour < WORKTIME.startHour) {
            // si esta antes de horario laboral, mover al día anterior en endHour
            let prev = addDays(d, -1)
            // Asegurar que prev es dia lavoral y no festivo
            let isHolidayPrev = await this.holidaysService.isHoliday(prev).catch(() => { throw new HttpException({ error: 'ServiceUnavailable', message: 'Could not fetch holidays' }, HttpStatus.SERVICE_UNAVAILABLE) })
            while (!(this.isBusinessDayLocal(prev) && !isHolidayPrev)) {
                prev = addDays(prev, -1)
                isHolidayPrev = await this.holidaysService.isHoliday(prev).catch(() => { throw new HttpException({ error: 'ServiceUnavailable', message: 'Could not fetch holidays' }, HttpStatus.SERVICE_UNAVAILABLE) })
            }
            return setHours(setMinutes(setSeconds(prev, 0), 0), WORKTIME.endHour)
        }

        // Si está dentro de horario laboral y en día hábil -> mantener
        return dateLocal
    }

    private async addBusinessDays(date: Date, days: number): Promise<Date> {
        let result = new Date(date)
        let added = 0

        while (added < days) {
            result = addDays(result, 1)
            if (await this.isBusinessDay(result)) added++
        }

        return result
    }

    private async addBusinessHours(dateLocal: Date, hours: number): Promise<Date> {
        let result: Date = new Date(dateLocal)
        let remaining = hours

        while (remaining > 0) {
            // Si no es business day o es festivo, saltar al siguiente día hábil a las 8:00
            const isHoliday = await this.holidaysService.isHoliday(result).catch(() => { throw new HttpException({ error: 'ServiceUnavailable', message: 'Could not fetch holidays' }, HttpStatus.SERVICE_UNAVAILABLE) })
            if (!this.isBusinessDayLocal(result) || isHoliday) {
                result = await this.moveToNextWorkDayStart(result)
                continue
            }

            // Si no estamos en periodo laboral, mover al siguiente bloque laboral válido
            if (!this.isWithinWorkHoursLocal(result)) {
                result = await this.moveToNextWorkPeriod(result)
                continue
            }

            // Determinar fin del bloque actual (mañana o tarde) en horas
            const currentHour = result.getHours()
            const currentMinute = result.getMinutes()
            const inMorning = currentHour < WORKTIME.lunchStart || (currentHour === WORKTIME.lunchStart && currentMinute === 0)
            const blockEndHour = inMorning ? WORKTIME.lunchStart : WORKTIME.endHour

            // calcular minutos/hours disponibles en el bloque actual
            const available = blockEndHour - currentHour - (currentMinute > 0 ? currentMinute / 60 : 0)
            

            if (remaining <= available) {
                result = addHours(result, remaining)
                remaining = 0
            } else {
                // Avanzar al final del bloque
                result = setHours(setMinutes(setSeconds(result, 0), 0), blockEndHour)
                remaining -= available
                // Si era mañana, saltar a 13:00 (lunchEnd)
                if (blockEndHour === WORKTIME.lunchStart) {
                    result = setHours(setMinutes(setSeconds(result, 0), 0), WORKTIME.lunchEnd)
                } else {
                    // era final de jornada -> mover al siguiente día hábil a las 8:00
                    result = await this.moveToNextWorkDayStart(result)
                }
            }
        }

        return result
    }

    private async moveToNextWorkDayStart(date: Date): Promise<Date> {
        let next = addDays(date, 1)
        while (!(await this.isBusinessDay(next))) {
            next = addDays(next, 1)
        }
        return setHours(setMinutes(next, 0), WORKTIME.startHour)
    }

    private async moveToNextWorkPeriod(date: Date): Promise<Date> {
        const hour = date.getHours()

        // Antes del inicio laboral → mover a 8:00
        if (hour < WORKTIME.startHour) {
            return setHours(setMinutes(date, 0), WORKTIME.startHour)
        }

        // Durante almuerzo → mover a 1:00 p.m.
        if (hour >= WORKTIME.lunchStart && hour < WORKTIME.lunchEnd) {
            return setHours(setMinutes(date, 0), WORKTIME.lunchEnd)
        }

        // Después de jornada → pasar al siguiente día laboral a las 8:00
        if (hour >= WORKTIME.endHour) {
            return await this.moveToNextWorkDayStart(date)
        }

        return date
    }

    /**
 * Verifica si una fecha dada es un festivo nacional colombiano.
 * @param date Fecha a evaluar
 */
    private async isHoliday(date: Date): Promise<boolean> {
        const year: number = date.getFullYear()
        const holidays: string[] = await this.holidaysService.getHolidaysForYear(year)
        return holidays.some((holiday: string | number | Date) => isSameDay(new Date(holiday), date))
    }


    /** Verifica si la fecha es un día hábil (lunes a viernes, no festivo) */
    private async isBusinessDay(date: Date): Promise<boolean> {
        return !isWeekend(date) && !(await this.isHoliday(date))
    }

    /** Verifica si la hora está dentro del horario laboral */
    private isWithinWorkHours(date: Date): boolean {
        const hour: number = date.getHours()
        const { startHour, lunchStart, lunchEnd, endHour } = WORKTIME

        // Dentro de la mañana laboral
        if (hour >= startHour && hour < lunchStart) return true

        // Dentro de la tarde laboral
        if (hour >= lunchEnd && hour < endHour) return true

        return false
    }

    private isBusinessDayLocal(date: Date): boolean {
        // Lunes = 1 ... Domingo = 0/7 (getDay: 0 domingo)
        return !isWeekend(date)
    }

    private isWithinWorkHoursLocal(date: Date): boolean {
        const hour = date.getHours()
        const minute = date.getMinutes()
        // Validar bloques [8:00-12:00) y [13:00-17:00)
        if (hour >= WORKTIME.startHour && (hour < WORKTIME.lunchStart || (hour === WORKTIME.lunchStart && minute === 0))) {
            if (hour < WORKTIME.lunchStart) return true
        }
        if (hour >= WORKTIME.lunchEnd && hour < WORKTIME.endHour) return true
        return false
    }
}
