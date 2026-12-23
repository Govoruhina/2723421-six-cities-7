import { once } from 'node:events';

import { inject, injectable } from 'inversify';
import express, { type Express } from 'express';
import { StatusCodes } from 'http-status-codes';

import type { Config } from '../shared/config/config.interface.js';
import type { Logger } from '../shared/logger/logger.interface.js';
import type { DatabaseClient } from '../shared/database/database-client.interface.js';
import type { ControllerInterface } from '../shared/controller/controller.interface.js';

import { Component } from '../types/component.enum.js';
import { HttpError } from '../shared/errors/http-error.js';
import { ExceptionFilter } from '../shared/errors/exception-filter.js';
import asyncHandler from 'express-async-handler';
import { authenticate } from '../shared/modules/user/auth.js';

import cors from 'cors';

@injectable()
export class Application {
  private readonly expressApp: Express = express();

  constructor(
    @inject(Component.Logger)
    private readonly logger: Logger,

    @inject(Component.Config)
    private readonly config: Config,

    @inject(Component.DatabaseClient)
    private readonly databaseClient: DatabaseClient,

    @inject(Component.UserController)
    private readonly userController: ControllerInterface,

    @inject(Component.OfferController)
    private readonly offerController: ControllerInterface,

    @inject(Component.CommentController)
    private readonly commentController: ControllerInterface
  ) {}

  private registerMiddleware(): void {
    this.expressApp.use(cors());

    this.expressApp.use(express.json());

    this.expressApp.use(
      '/upload',
      express.static(this.config.getUploadDirectory())
    );

    this.expressApp.use(
      '/static',
      express.static('static')
    );

    this.expressApp.use(asyncHandler(authenticate));
  }

  private registerRoutes(): void {
    this.expressApp.use(this.userController.router);
    this.expressApp.use('/offers', this.offerController.router);
    this.expressApp.use('/offers', this.commentController.router);
    this.expressApp.use((_request, _response, next) => {
      next(new HttpError(StatusCodes.NOT_FOUND, 'Ресурс не найден'));
    });
  }

  private registerExceptionFilter(): void {
    const exceptionFilter = new ExceptionFilter(this.logger);

    this.expressApp.use(
      exceptionFilter.catch.bind(exceptionFilter)
    );
  }

  public async init(): Promise<void> {
    this.logger.info('Приложение инициализировано');

    const port = this.config.getPort();

    this.logger.info(`Порт приложения: ${port}`);

    await this.databaseClient.connect();

    try {
      this.registerMiddleware();
      this.registerRoutes();
      this.registerExceptionFilter();

      const server = this.expressApp.listen(port);
      await once(server, 'listening');
    } catch (error) {
      await this.databaseClient.disconnect();
      throw error;
    }

    this.logger.info(`Сервер запущен на http://localhost:${port}`);
  }
}
