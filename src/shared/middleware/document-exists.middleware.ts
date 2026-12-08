import type {
  Request,
  Response,
  NextFunction
} from 'express';

import { StatusCodes } from 'http-status-codes';

import type { Middleware } from './middleware.interface.js';
import type { DocumentExists } from './document-exists.interface.js';
import { HttpError } from '../errors/http-error.js';

export class DocumentExistsMiddleware implements Middleware {
  constructor(
    private readonly service: DocumentExists,
    private readonly entityName: string,
    private readonly paramName: string
  ) {}

  public async execute(
    req: Request,
    _res: Response,
    next: NextFunction
  ): Promise<void> {
    const id = req.params[this.paramName];

    if (!await this.service.exists(id)) {
      throw new HttpError(
        StatusCodes.NOT_FOUND,
        `${this.entityName} не найден`
      );
    }

    next();
  }
}
