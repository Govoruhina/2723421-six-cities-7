import type {
  Request,
  Response,
  NextFunction
} from 'express';

import { StatusCodes } from 'http-status-codes';

import type { Logger } from '../logger/logger.interface.js';
import { HttpError } from './http-error.js';

export class ExceptionFilter {
  constructor(
    private readonly logger: Logger
  ) {}

  public catch(
    error: unknown,
    _req: Request,
    res: Response,
    next: NextFunction
  ): void {
    this.logger.error(
      error instanceof Error
        ? error.message
        : String(error)
    );

    if (res.headersSent) {
      next(error);
      return;
    }

    if (error instanceof HttpError) {
      res.status(error.statusCode).json({
        message: error.message
      });

      return;
    }

    if (
      error instanceof SyntaxError &&
      'type' in error &&
      error.type === 'entity.parse.failed'
    ) {
      res.status(StatusCodes.BAD_REQUEST).json({
        message: 'Некорректный JSON'
      });

      return;
    }

    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: 'Внутренняя ошибка сервера'
    });
  }
}
