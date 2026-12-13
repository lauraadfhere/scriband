import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const allowedOrigins = (
    process.env.CORS_ORIGINS ||
    `${process.env.FRONTEND_URL || 'http://localhost:3000'},http://localhost:3000,http://localhost:3001,https://scriband.health,https://www.scriband.health,https://scriband.cquesenberry5.workers.dev`
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  // Deployed Worker + tunnel domains used to expose this API publicly
  const allowedPatterns = [
    /^https:\/\/[a-z0-9-]+\.workers\.dev$/,
    /^https:\/\/[a-z0-9-]+\.pages\.dev$/,
    /^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/,
    /^https:\/\/[a-z0-9-]+\.loca\.lt$/,
  ];

  app.enableCors({
    origin: (origin, callback) => {
      // Non-browser requests (curl, health checks) carry no Origin
      if (!origin || allowedOrigins.includes(origin) || allowedPatterns.some((re) => re.test(origin))) {
        callback(null, true);
      } else {
        callback(new Error(`Origin ${origin} not allowed by CORS`));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Bypass-Tunnel-Reminder'],
    exposedHeaders: ['Content-Disposition'],
  });

  // Basic security headers (helmet-style, without the extra dependency)
  app.use((req: any, res: any, next: any) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-XSS-Protection', '0');
    next();
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('BILLIANT Healthcare API')
    .setDescription(
      'Healthcare platform API connecting patients with verified medical professionals',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('auth', 'Authentication endpoints')
    .addTag('patients', 'Patient management')
    .addTag('doctors', 'Doctor management')
    .addTag('appointments', 'Appointment booking and management')
    .addTag('prescriptions', 'Prescription management')
    .addTag('medical-records', 'Medical records')
    .addTag('labs', 'Laboratory results')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3001;
  await app.listen(port);

  console.log(`🚀 BILLIANT Healthcare API running on: http://localhost:${port}`);
  console.log(`📚 API Documentation: http://localhost:${port}/api/docs`);
}

bootstrap().catch((error) => {
  console.error('❌ Failed to start BILLIANT API:', error?.message || error);
  console.error(
    '→ Fix DATABASE_URL in backend/.env (Prisma Postgres must accept connections), then run: npm run dev:api',
  );
  process.exit(1);
});
