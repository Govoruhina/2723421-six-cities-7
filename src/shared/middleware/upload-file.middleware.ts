import type {
  Request,
  Response,
  NextFunction
} from 'express';

import multer from 'multer';
import { extension } from 'mime-types';
import { nanoid } from 'nanoid';
import { StatusCodes } from 'http-status-codes';

import type { Middleware } from './middleware.interface.js';
import { HttpError } from '../errors/http-error.js';

export class UploadFileMiddleware implements Middleware {
  constructor(
    private readonly uploadDirectory: string,
    private readonly fieldName: string
  ) {}

  public execute(
    req: Request,
    res: Response,
    next: NextFunction
  ): void {
    const storage = multer.diskStorage({
      destination: this.uploadDirectory,

      filename: (_req, file, callback) => {
        const fileExtension = extension(file.mimetype);

        callback(
          null,
          `${nanoid()}.${fileExtension}`
        );
      }
    });

    const upload = multer({
      storage,

      fileFilter: (_req, file, callback) => {
        if (
          file.mimetype !== 'image/jpeg' &&
          file.mimetype !== 'image/png'
        ) {
          callback(
            new HttpError(
              StatusCodes.BAD_REQUEST,
              'Допускаются только изображения JPG и PNG'
            )
          );

          return;
        }

        callback(null, true);
      }
    });

    upload.single(this.fieldName)(req, res, next);
  }
}
