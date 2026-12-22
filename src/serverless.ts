import type { INestApplication } from '@nestjs/common';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApp } from './create-app.js';

let appPromise: Promise<INestApplication> | undefined;

export default async function handler(
  request: IncomingMessage,
  response: ServerResponse,
) {
  appPromise ??= createApp().then(async (app) => {
    await app.init();
    return app;
  });

  const app = await appPromise;
  const expressApp = app.getHttpAdapter().getInstance();
  return expressApp(request, response);
}