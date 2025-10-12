import { Test, TestingModule } from '@nestjs/testing';
import { WorktimeService } from './worktime.service';
import { HolidaysService } from '../common/holidays/holidays.service';
import { ConfigModule } from '@nestjs/config';

describe('WorktimeService', () => {
    let service: WorktimeService;

    beforeAll(async () => {
        const module: TestingModule = await Test.createTestingModule({
            imports: [ConfigModule.forRoot()],
            providers: [WorktimeService, HolidaysService],
        }).compile();

        service = module.get<WorktimeService>(WorktimeService);
    });

    describe('addWorktime', () => {
        it('1️⃣ Viernes 5:00 p.m. +1h → Lunes 9:00 a.m. (Colombia)', async () => {
            const result = await service.addWorktime(
                undefined,
                1,
                '2025-10-03T22:00:00.000Z' // Viernes 5:00 p.m. COL = 22:00 UTC
            );
            expect(result.date).toBe('2025-10-06T14:00:00.000Z');
        });

        it('2️⃣ Sábado 2:00 p.m. +1h → Lunes 9:00 a.m. (Colombia)', async () => {
            const result = await service.addWorktime(
                undefined,
                1,
                '2025-10-04T19:00:00.000Z' // Sábado 2:00 p.m. COL = 19:00 UTC
            );
            expect(result.date).toBe('2025-10-06T14:00:00.000Z');
        });

        it('3️⃣ Martes 3:00 p.m. +1d +4h → Jueves 10:00 a.m. (Colombia)', async () => {
            const result = await service.addWorktime(
                1,
                4,
                '2025-10-07T20:00:00.000Z' // Martes 3:00 p.m. COL
            );
            expect(result.date).toBe('2025-10-09T15:00:00.000Z');
        });

        it('4️⃣ Domingo 6:00 p.m. +1d → Lunes 5:00 p.m. (Colombia)', async () => {
            const result = await service.addWorktime(
                1,
                undefined,
                '2025-10-05T23:00:00.000Z' // Domingo 6:00 p.m. COL
            );
            expect(result.date).toBe('2025-10-06T22:00:00.000Z');
        });

        it('5️⃣ Laboral 8:00 a.m. +8h → 5:00 p.m. mismo día', async () => {
            const result = await service.addWorktime(
                undefined,
                8,
                '2025-10-06T13:00:00.000Z' // Lunes 8:00 a.m. COL
            );
            expect(result.date).toBe('2025-10-06T22:00:00.000Z');
        });

        it('6️⃣ Laboral 8:00 a.m. +1d → 8:00 a.m. siguiente día', async () => {
            const result = await service.addWorktime(
                1,
                undefined,
                '2025-10-06T13:00:00.000Z' // Lunes 8:00 a.m. COL
            );
            expect(result.date).toBe('2025-10-07T13:00:00.000Z');
        });

        it('7️⃣ Laboral 12:30 p.m. +1d → 12:00 p.m. siguiente día', async () => {
            const result = await service.addWorktime(
                1,
                undefined,
                '2025-10-06T17:30:00.000Z' // Lunes 12:30 p.m. COL
            );
            expect(result.date).toBe('2025-10-07T17:00:00.000Z');
        });

        it('8️⃣ Laboral 11:30 a.m. +3h → 3:30 p.m. mismo día', async () => {
            const result = await service.addWorktime(
                undefined,
                3,
                '2025-10-06T16:30:00.000Z' // 11:30 a.m. COL
            );
            expect(result.date).toBe('2025-10-06T20:30:00.000Z');
        });

        it('9️⃣ Fecha con festivos (Semana Santa) → lunes 21 3:00 p.m.', async () => {
            const result = await service.addWorktime(
                5,
                4,
                '2025-04-10T15:00:00.000Z'
            );
            expect(result.date).toBe('2025-04-21T20:00:00.000Z');
        });
    });
});
