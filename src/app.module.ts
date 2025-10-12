import { Module } from '@nestjs/common'
import { WorktimeModule } from './worktime/worktime.module'
import { HolidaysService } from './common/holidays/holidays.service'
import { HolidaysModule } from './common/holidays/holidays.module'

@Module({
  imports: [WorktimeModule, HolidaysModule],
  controllers: [],
  providers: [HolidaysService],
})
export class AppModule {}
