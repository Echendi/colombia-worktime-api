import { Module } from '@nestjs/common';
import { WorktimeController } from './worktime.controller';
import { WorktimeService } from './worktime.service';
import { HolidaysModule } from '../common/holidays/holidays.module';

@Module({
  imports: [HolidaysModule],
  controllers: [WorktimeController],
  providers: [WorktimeService]   
})
export class WorktimeModule {}
