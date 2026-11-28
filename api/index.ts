// api/index.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module.js';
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

export default async function handler(req: any, res: any) {
  const server = await createNestServer();
  return server(req, res);
}
