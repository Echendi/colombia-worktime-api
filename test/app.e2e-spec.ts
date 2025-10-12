import request from 'supertest';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '../src/app.module';
import { ValidationExceptionFilter } from '../src//common/filters/http-exception.filter';

describe('WorktimeController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.useGlobalFilters(new ValidationExceptionFilter());

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /worktime/add', () => {
    it('1. ✅ debe retornar la fecha ajustada correctamente (200)', async () => {
      const response = await request(app.getHttpServer())
        .get('/worktime/add')
        .query({
          date: '2025-10-03T22:00:00.000Z',
          hours: 1,
        })
        .expect(200);

      expect(Object.keys(response.body)).toEqual(['date']);
      expect(response.body.date).toBe('2025-10-06T14:00:00.000Z');
    });

    it('2. ❌ debe retornar error 400 si days es negativo', async () => {
      const response = await request(app.getHttpServer())
        .get('/worktime/add')
        .query({
          date: '2025-07-31T14:00:00Z',
          days: -1,
        })
        .expect(400);

      expect(response.body).toEqual({
        error: 'InvalidParameters',
        message: expect.stringContaining('days no puede ser negativo'),
      });
    });

    it('3. ❌ debe retornar error 400 si la fecha es inválida', async () => {
      const response = await request(app.getHttpServer())
        .get('/worktime/add')
        .query({
          date: '2025/07/31 14:00', // formato inválido
          days: 1,
        })
        .expect(400);

      expect(response.body).toEqual({
        error: 'InvalidParameters',
        message: expect.stringContaining('date debe ser una fecha ISO 8601'),
      });
    });

    it('4. ❌ debe retornar error 400 si los parámetros son no numéricos', async () => {
      const response = await request(app.getHttpServer())
        .get('/worktime/add')
        .query({
          date: '2025-07-31T14:00:00Z',
          days: 'abc', // no numérico
          hours: 'xyz',
        })
        .expect(400);

      expect(response.body).toEqual({
        error: 'InvalidParameters',
        message: expect.any(String),
      });
    });

    it('5. ❌ debe retornar error 400 si days es un texto no numérico', async () => {
      const response = await request(app.getHttpServer())
        .get('/worktime/add')
        .query({
          date: '2025-07-31T14:00:00Z',
          days: 'un_dia',
        })
        .expect(400);

      expect(response.body).toEqual({
        error: 'InvalidParameters',
        message: expect.stringContaining('days debe ser un número'),
      });
    });

    it('6. ❌ debe retornar error 400 si hours es un texto no numérico', async () => {
      const response = await request(app.getHttpServer())
        .get('/worktime/add')
        .query({
          date: '2025-07-31T14:00:00Z',
          hours: 'dos',
        })
        .expect(400);

      expect(response.body).toEqual({
        error: 'InvalidParameters',
        message: expect.any(String),
      });
    });

    it('7. ❌ debe retornar error 400 si hours es negativo', async () => {
      const response = await request(app.getHttpServer())
        .get('/worktime/add')
        .query({
          date: '2025-07-31T14:00:00Z',
          hours: -5,
        })
        .expect(400);

      expect(response.body).toEqual({
        error: 'InvalidParameters',
        message: expect.any(String),
      });
    });

    it('8. ❌ debe retornar error 400 si la fecha está en formato DD/MM/YYYY', async () => {
      const response = await request(app.getHttpServer())
        .get('/worktime/add')
        .query({
          date: '31/07/2025',
          days: 1,
        })
        .expect(400);

      expect(response.body).toEqual({
        error: 'InvalidParameters',
        message: expect.any(String),
      });
    });

    it('9. ❌ debe retornar error 400 si la fecha no tiene zona horaria', async () => {
      const response = await request(app.getHttpServer())
        .get('/worktime/add')
        .query({
          date: '2025-07-31 14:00:00', // ❌ sin 'T' ni 'Z'
          days: 1,
        })
        .expect(400);

      expect(response.body).toEqual({
        error: 'InvalidParameters',
        message: expect.any(String),
      });
    });

    it('10. ❌ debe retornar error 400 si la fecha es un número inválido', async () => {
      const response = await request(app.getHttpServer())
        .get('/worktime/add')
        .query({
          date: '999999999999999999999', // ❌ timestamp inválido
          days: 1,
        })
        .expect(400);

      expect(response.body).toEqual({
        error: 'InvalidParameters',
        message: expect.any(String),
      });
    });
  });
});
