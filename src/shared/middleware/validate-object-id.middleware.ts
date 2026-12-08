import type {
  Request,
  Response,
  NextFunction
} from 'express';

import { isObjectIdOrHexString } from 'mongoose';
import { StatusCodes } from 'http-status-codes';

import type { Middleware } from './middleware.interface.js';
import { HttpError } from '../errors/http-error.js';

export class ValidateObjectIdMiddleware implements Middleware {
  constructor(
    private readonly paramName: string
  ) {}

  public execute(
    req: Request,
    _res: Response,
    next: NextFunction
  ): void {
    const objectId = req.params[this.paramName];

    if (!isObjectIdOrHexString(objectId)) {
      throw new HttpError(
        StatusCodes.BAD_REQUEST,
        `Некорректный идентификатор: ${this.paramName}`
      );
    }

    next();
  }
}
