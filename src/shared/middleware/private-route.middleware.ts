import type {
  Request,
  Response,
  NextFunction
} from 'express';

import { StatusCodes } from 'http-status-codes';

import type { Middleware } from './middleware.interface.js';
import { HttpError } from '../errors/http-error.js';

export class PrivateRouteMiddleware implements Middleware {
  public execute(
    _req: Request,
    res: Response,
    next: NextFunction
  ): void {
    if (typeof res.locals.userId !== 'string') {
      throw new HttpError(
        StatusCodes.UNAUTHORIZED,
        'Пользователь не авторизован'
      );
    }

    next();
  }
}
