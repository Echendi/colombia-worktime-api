import { Controller, Get, Query } from '@nestjs/common'
import { WorktimeService } from './worktime.service'
import { AddWorktimeDto } from './dto/add-worktime.dto'
import { ValidateNested } from 'class-validator'
import { plainToInstance } from 'class-transformer'
import { ValidationPipe } from '@nestjs/common'

@Controller('worktime')
export class WorktimeController {
    constructor(private readonly worktimeService: WorktimeService) { }

    @Get('add')
    async addWorktime(
        @Query(new ValidationPipe({ transform: true })) params: AddWorktimeDto,
    ) {
        const { days, hours, date } = params
        const result = await this.worktimeService.addWorktime(days, hours, date )
        return { result }
    }
}
