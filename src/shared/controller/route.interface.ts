import type {
  Request,
  Response,
  NextFunction
} from 'express';

import type { HttpMethod } from './http-method.enum.js';
import type { Middleware } from '../middleware/middleware.interface.js';

export interface Route {
  path: string;
  method: HttpMethod;

  handler: (
    req: Request,
    res: Response,
    next: NextFunction
  ) => void | Promise<void>;

  middlewares?: Middleware[];
}
