import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 1. Keamanan Dasar: HTTP Security Headers menggunakan Helmet
  app.use(helmet());

  // 2. Konfigurasi CORS hanya untuk origin frontend React
  app.enableCors({
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // 3. Validasi ketat seluruh payload DTO (mencegah mass assignment & input tak terduga)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  await app.listen(3000);
  console.log('Backend berjalan di http://localhost:3000');
}
bootstrap();