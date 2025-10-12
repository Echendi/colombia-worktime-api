import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationExceptionFilter } from './common/filters/http-exception.filter';
import { NestExpressApplication } from '@nestjs/platform-express';
import express from 'express';

export async function bootstrap(): Promise<express.Application> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useGlobalFilters(new ValidationExceptionFilter());
  await app.init();
  return app.getHttpAdapter().getInstance(); 
}

if (process.env.IS_OFFLINE) {
  bootstrap().then((server) => {
    const port = process.env.PORT ?? 3000;
    server.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  });
}
