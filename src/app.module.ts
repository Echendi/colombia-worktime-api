import { Module } from '@nestjs/common'
import { WorktimeModule } from './worktime/worktime.module'
import { HolidaysService } from './common/holidays/holidays.service'
import { HolidaysModule } from './common/holidays/holidays.module'
import { ConfigModule } from '@nestjs/config'

@Module({
  imports: [
    WorktimeModule,
    HolidaysModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
  ],
  controllers: [],
  providers: [HolidaysService],
})
export class AppModule {}
