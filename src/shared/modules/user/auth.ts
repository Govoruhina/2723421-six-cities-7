import jwt from 'jsonwebtoken';
import type { Request, Response, NextFunction } from 'express';

import { UserModel } from './user.model.js';

function getSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET не задан');
  }

  return secret;
}

export function createToken(email: string): string {
  return jwt.sign(
    { email },
    getSecret(),
    { expiresIn: '1d' }
  );
}

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith('Bearer ')) {
    next();
    return;
  }

  const token = authorization.slice(7);
  const secret = getSecret();

  let payload;

  try {
    payload = jwt.verify(token, secret);
  } catch {
    next();
    return;
  }

  if (
    typeof payload === 'string' ||
    typeof payload.email !== 'string'
  ) {
    next();
    return;
  }

  const user = await UserModel.findOne({
    email: payload.email
  });

  if (user !== null) {
    res.locals.userId = user._id.toString();
  }

  next();
}
