import 'reflect-metadata';

import { Application } from './app/application.js';
import { createApplicationContainer } from './container.js';
import { Component } from './types/component.enum.js';

try {
  const container = createApplicationContainer();
  const application = container.get<Application>(Component.Application);

  await application.init();
} catch (error: unknown) {
  const message = error instanceof Error ? error.message : String(error);

  console.error(`Ошибка запуска: ${message}`);
  process.exitCode = 1;
}
