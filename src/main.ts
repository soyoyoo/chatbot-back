import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import type { NestExpressApplication } from '@nestjs/platform-express';

let cachedApp: any;

// 기본 허용 목록 + 환경변수(FRONTEND_URL) 동적 추가 및 끝 슬래시('/') 자동 제거
const allowedOrigins = [
  'https://chatbot-front-xi.vercel.app',
  'http://localhost:5173', // 로컬 프론트엔드 개발 테스트용 (필요 없으면 삭제 가능)
  process.env.FRONTEND_URL,
]
  .filter((origin): origin is string => Boolean(origin))
  .map((origin) => origin.replace(/\/$/, ''));

const corsOptions = {
  origin: allowedOrigins,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
};

async function createNestServer() {
  if (!cachedApp) {
    const app = await NestFactory.create<NestExpressApplication>(AppModule);
    app.enableCors(corsOptions); // Vercel 배포 환경 CORS 적용
    await app.init();
    cachedApp = app.getHttpAdapter().getInstance();
  }
  return cachedApp;
}

// 로컬 환경에서만 포트 리스닝 실행
if (!process.env.VERCEL) {
  const app = await NestFactory.create(AppModule);
  app.enableCors(corsOptions); // 로컬 환경 CORS 적용
  await app.listen(process.env.PORT ?? 3000);
}

// Vercel 서버리스 환경용 핸들러 Export
export default async function handler(req: any, res: any) {
  const server = await createNestServer();
  return server(req, res);
}
