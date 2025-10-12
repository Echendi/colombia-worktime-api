import axios from 'axios'
import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common'
import { isSameDay } from 'date-fns'
import { ConfigService } from '@nestjs/config'

@Injectable()
export class HolidaysService {
    private readonly logger = new Logger(HolidaysService.name)
    private cache = new Map<number, string[]>()
    private readonly sourceUrl: string;

    constructor(private readonly configService: ConfigService) {
        const url = this.configService.get<string>('WORKING_DAYS_SOURCE_URL');
        if (!url) { throw new Error('WORKING_DAYS_SOURCE_URL is not defined in environment variables');}
        this.sourceUrl = url;
    }

    public async getHolidaysForYear(year: number): Promise<string[]> {
        if (this.cache.has(year)) return this.cache.get(year)!

        try {
            const res = await axios.get<string[]>(this.sourceUrl, { timeout: 5000 })
            
            const all: string[] = Array.isArray(res.data) ? res.data : []
            
            const filtered = all.filter(d => d.startsWith(`${year}-`))
            this.cache.set(year, filtered)
            return filtered
        } catch (err) {
            this.logger.error(`Error fetching holidays from ${this.sourceUrl}: ${err}`)
            throw new HttpException(
                { error: 'ServiceUnavailable', message: 'Could not fetch holidays' },
                HttpStatus.SERVICE_UNAVAILABLE,
            )
        }
    }

    public async isHoliday(date: Date): Promise<boolean> {
        const year = date.getFullYear()
        const holidays = await this.getHolidaysForYear(year)
        return holidays.some(h => isSameDay(new Date(h), date))
    }
}
