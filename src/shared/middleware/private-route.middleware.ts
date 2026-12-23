import type {
  Request,
  Response,
  NextFunction
} from 'express';

import { StatusCodes } from 'http-status-codes';

import type { Middleware } from './middleware.interface.js';
import { HttpError } from '../errors/http-error.js';

export function getAuthenticatedUserId(res: Response): string {
  const userId = res.locals.userId;

  if (typeof userId !== 'string') {
    throw new HttpError(
      StatusCodes.UNAUTHORIZED,
      'Пользователь не авторизован'
    );
  }

  return userId;
}

export class PrivateRouteMiddleware implements Middleware {
  public execute(
    _req: Request,
    res: Response,
    next: NextFunction
  ): void {
    getAuthenticatedUserId(res);

    next();
  }
}
