import 'dotenv/config';
import { RequestMethod } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { existsSync, mkdirSync } from 'fs';
import { json, static as serveStatic } from 'express';
import { join } from 'path';
import { AppModule } from './app.module';
import { getMtlsHttpsOptions } from './services/mtls/config/mtls.config';
import { getEnv } from './shared/env';

async function bootstrap() {
  const uploadPaths = [
    join(process.cwd(), 'uploads', 'categories'),
    join(process.cwd(), 'uploads', 'products'),
  ];
  const httpsOptions = getMtlsHttpsOptions();
  const app = await NestFactory.create(AppModule, {
    rawBody: true,
    ...(httpsOptions ? { httpsOptions } : {}),
  });

  // Increase body parser limit for review image uploads (must run before NestJS internal parser)
  const expressApp = app.getHttpAdapter().getInstance();
  expressApp.use(json({
    limit: '10mb',
    verify: (req: any, _res, buf) => {
      req.rawBody = buf;
    },
  }));

  uploadPaths.forEach((uploadPath) => {
    if (!existsSync(uploadPath)) {
      mkdirSync(uploadPath, { recursive: true });
    }
  });

  app.enableCors({
    credentials: true,
    origin: (origin, callback) => {
      if (!origin || isCorsOriginAllowed(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`CORS origin is not allowed: ${origin}`));
    },
  });
  app.setGlobalPrefix('api', {
    exclude: [{ path: '/', method: RequestMethod.POST }],
  });
  app.use('/uploads', serveStatic(join(process.cwd(), 'uploads')));
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();

function getCorsOrigins(): string[] {
  return getEnv(
    'FRONTEND_URLS',
    'http://127.0.0.1:3001,http://localhost:3001,http://127.0.0.1:3000,http://localhost:3000',
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function isCorsOriginAllowed(origin: string): boolean {
  if (getCorsOrigins().includes(origin)) {
    return true;
  }

  try {
    const url = new URL(origin);

    return (
      ['localhost', '127.0.0.1'].includes(url.hostname) ||
      url.hostname.endsWith('.ngrok-free.app') ||
      url.hostname.endsWith('.ngrok-free.dev')
    );
  } catch {
    return false;
  }
}
