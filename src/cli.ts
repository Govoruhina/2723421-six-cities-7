#!/usr/bin/env node

import 'reflect-metadata';
import chalk from 'chalk';

import { CliApp } from './cli/cli-app.js';
import { GenerateCommand } from './cli/commands/generate-command.js';
import { HelpCommand } from './cli/commands/help-command.js';
import { ImportCommand } from './cli/commands/import-command.js';
import { VersionCommand } from './cli/commands/version-command.js';

import { createApplicationContainer } from './container.js';
import { Component } from './types/component.enum.js';

const cli = new CliApp();

try {
  const args = process.argv.slice(2);

  cli.registerCommands([
    new HelpCommand(),
    new VersionCommand(),
    new GenerateCommand(),
    {
      name: '--import',
      async run(...importArgs: string[]): Promise<void> {
        const container = createApplicationContainer();
        const command = container.get<ImportCommand>(
          Component.ImportCommand
        );

        await command.run(...importArgs);
      }
    }
  ]);

  await cli.run(args);
} catch (error: unknown) {
  const message = error instanceof Error
    ? error.message
    : String(error);

  console.error(chalk.red(`Ошибка: ${message}`));
  process.exitCode = 1;
}
