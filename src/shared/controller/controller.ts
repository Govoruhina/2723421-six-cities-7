import { Router, type Response } from 'express';
import { injectable } from 'inversify';
import { StatusCodes } from 'http-status-codes';
import asyncHandler from 'express-async-handler';

import type { ControllerInterface } from './controller.interface.js';
import type { Route } from './route.interface.js';

@injectable()
export abstract class Controller implements ControllerInterface {
  public readonly router = Router();

  public addRoute(route: Route): void {
    const middlewares = route.middlewares?.map(
      (middleware) =>
        asyncHandler(middleware.execute.bind(middleware))
    ) ?? [];

    this.router[route.method](
      route.path,
      ...middlewares,
      asyncHandler(route.handler)
    );
  }

  protected send(
    res: Response,
    statusCode: number,
    data: unknown
  ): void {
    res.status(statusCode).json(data);
  }

  protected sendOk(
    res: Response,
    data: unknown
  ): void {
    this.send(res, StatusCodes.OK, data);
  }

  protected sendCreated(
    res: Response,
    data: unknown
  ): void {
    this.send(res, StatusCodes.CREATED, data);
  }

  protected sendNoContent(res: Response): void {
    res.status(StatusCodes.NO_CONTENT).end();
  }
}
