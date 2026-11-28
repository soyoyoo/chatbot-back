import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import type { NestExpressApplication } from '@nestjs/platform-express';

let cachedApp: any;

async function createNestServer() {
  if (!cachedApp) {
    const app = await NestFactory.create<NestExpressApplication>(AppModule);
    app.enableCors();
    await app.init();
    cachedApp = app.getHttpAdapter().getInstance();
  }
  return cachedApp;
}

// 로컬 환경에서만 포트 리스닝 실행
if (!process.env.VERCEL) {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  await app.listen(process.env.PORT ?? 3000);
}

// Vercel 서버리스 환경용 핸들러 Export
export default async function handler(req: any, res: any) {
  const server = await createNestServer();
  return server(req, res);
}
