// api/index.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module.js';
import type { NestExpressApplication } from '@nestjs/platform-express';

let cachedApp: any;

async function createNestServer() {
  if (!cachedApp) {
    const app = await NestFactory.create<NestExpressApplication>(AppModule);

    // 기본 허용 목록 + 환경변수(FRONTEND_URL) 동적 추가 및 끝 슬래시('/') 자동 제거
    const allowedOrigins = [
      'https://chatbot-front-xi.vercel.app',
      'http://localhost:5173',
      process.env.FRONTEND_URL,
    ]
      .filter((origin): origin is string => Boolean(origin))
      .map((origin) => origin.replace(/\/$/, ''));

    app.enableCors({
      origin: allowedOrigins,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      credentials: true,
    });

    await app.init();
    cachedApp = app.getHttpAdapter().getInstance();
  }
  return cachedApp;
}

export default async function handler(req: any, res: any) {
  const server = await createNestServer();
  return server(req, res);
}
