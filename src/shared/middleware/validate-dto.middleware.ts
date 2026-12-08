import type {
  Request,
  Response,
  NextFunction
} from 'express';

import { plainToInstance } from 'class-transformer';
import type { ClassConstructor } from 'class-transformer';
import { validate } from 'class-validator';
import { StatusCodes } from 'http-status-codes';

import type { Middleware } from './middleware.interface.js';
import { HttpError } from '../errors/http-error.js';

export class ValidateDtoMiddleware implements Middleware {
  constructor(
    private readonly dto: ClassConstructor<object>
  ) {}

  public async execute(
    req: Request,
    _res: Response,
    next: NextFunction
  ): Promise<void> {
    if (
      typeof req.body !== 'object' ||
      req.body === null ||
      Array.isArray(req.body)
    ) {
      throw new HttpError(
        StatusCodes.BAD_REQUEST,
        'Некорректное тело запроса'
      );
    }

    const dtoInstance = plainToInstance(
      this.dto,
      req.body
    );

    const errors = await validate(dtoInstance, {
      whitelist: true,
      forbidNonWhitelisted: true
    });

    if (errors.length > 0) {
      throw new HttpError(
        StatusCodes.BAD_REQUEST,
        'Ошибка валидации входящих данных'
      );
    }

    req.body = dtoInstance;

    next();
  }
}
