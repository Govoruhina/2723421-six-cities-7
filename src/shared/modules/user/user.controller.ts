import { inject, injectable } from 'inversify';
import type { Request, Response } from 'express';
import { plainToInstance } from 'class-transformer';
import { StatusCodes } from 'http-status-codes';

import { Controller } from '../../controller/controller.js';
import { HttpMethod } from '../../controller/http-method.enum.js';
import { HttpError } from '../../errors/http-error.js';
import { Component } from '../../../types/component.enum.js';

import type { UserService } from './user.service.interface.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { LoginUserDto } from './dto/login-user.dto.js';

import { UserRdo } from './rdo/user.rdo.js';
import { createToken } from './auth.js';

import { ValidateDtoMiddleware } from '../../middleware/validate-dto.middleware.js';

@injectable()
export class UserController extends Controller {
  constructor(
    @inject(Component.UserService)
    private readonly userService: UserService
  ) {
    super();

    this.addRoute({
      path: '/users',
      method: HttpMethod.Post,
      handler: this.create.bind(this),
      middlewares: [
        new ValidateDtoMiddleware(CreateUserDto)
      ]
    });

    this.addRoute({
      path: '/login',
      method: HttpMethod.Post,
      handler: this.login.bind(this),
      middlewares: [
        new ValidateDtoMiddleware(LoginUserDto)
      ]
    });

    this.addRoute({
      path: '/login',
      method: HttpMethod.Get,
      handler: this.checkAuth.bind(this)
    });
  }

  public async create(
    req: Request,
    res: Response
  ): Promise<void> {
    if (typeof res.locals.userId === 'string') {
      throw new HttpError(
        StatusCodes.FORBIDDEN,
        'Пользователь уже авторизован'
      );
    }

    const dto: CreateUserDto = req.body;

    const existingUser =
      await this.userService.findByEmail(dto.email);

    if (existingUser !== null) {
      throw new HttpError(
        StatusCodes.CONFLICT,
        'Пользователь с таким email уже существует'
      );
    }

    const user = await this.userService.create(dto);

    const response = plainToInstance(
      UserRdo,
      user,
      { excludeExtraneousValues: true }
    );

    this.created(res, response);
  }

  public async login(
    req: Request,
    res: Response
  ): Promise<void> {
    const dto: LoginUserDto = req.body;

    const user = await this.userService.verifyUser(dto);

    if (user === null) {
      throw new HttpError(
        StatusCodes.UNAUTHORIZED,
        'Неверный email или пароль'
      );
    }

    this.ok(res, {
      token: createToken(user.email)
    });
  }

  public async checkAuth(
    _req: Request,
    res: Response
  ): Promise<void> {
    const userId = res.locals.userId;

    if (typeof userId !== 'string') {
      throw new HttpError(
        StatusCodes.UNAUTHORIZED,
        'Пользователь не авторизован'
      );
    }

    const user = await this.userService.findById(userId);

    if (user === null) {
      throw new HttpError(
        StatusCodes.UNAUTHORIZED,
        'Пользователь не найден'
      );
    }

    const response = plainToInstance(
      UserRdo,
      user,
      { excludeExtraneousValues: true }
    );

    this.ok(res, response);
  }
}
