import { addDays, setHours, setMinutes, setSeconds } from 'date-fns';
import { WORKTIME } from './constants';
import { isBusinessDay } from './business-day.util';

const { startHour, lunchStart, lunchEnd, endHour } = WORKTIME;
export function setToStartOfWorkDay(date: Date): Date {
    return setHours(setMinutes(setSeconds(date, 0), 0), startHour);
}

export function setToEndOfWorkDay(date: Date): Date {
    return setHours(setMinutes(setSeconds(date, 0), 0), endHour);
}

export function setToLunchEnd(date: Date): Date {
    return setHours(setMinutes(setSeconds(date, 0), 0), lunchEnd);
}

export function setToLunchStart(date: Date): Date {
    return setHours(setMinutes(setSeconds(date, 0), 0), lunchStart);
}

export function nextDay(date: Date): Date {
    return addDays(date, 1);
}

export function prevDay(date: Date): Date {
    return addDays(date, -1);
}