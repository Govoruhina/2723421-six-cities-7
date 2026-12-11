import { inject, injectable } from 'inversify';
import type { Request, Response } from 'express';
import { plainToInstance } from 'class-transformer';
import { StatusCodes } from 'http-status-codes';

import { Controller } from '../../controller/controller.js';
import { HttpMethod } from '../../controller/http-method.enum.js';
import { HttpError } from '../../errors/http-error.js';
import { Component } from '../../../types/component.enum.js';

import type { CommentService } from './comment.service.interface.js';
import type { CommentEntity } from './comment.entity.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import type { OfferService } from '../offer/offer.service.interface.js';
import type { UserService } from '../user/user.service.interface.js';

import { CommentRdo } from './rdo/comment.rdo.js';
import { ValidateObjectIdMiddleware } from '../../middleware/validate-object-id.middleware.js';
import { ValidateDtoMiddleware } from '../../middleware/validate-dto.middleware.js';
import { DocumentExistsMiddleware } from '../../middleware/document-exists.middleware.js';

import { PrivateRouteMiddleware } from '../../middleware/private-route.middleware.js';

@injectable()
export class CommentController extends Controller {
  constructor(
    @inject(Component.CommentService)
    private readonly commentService: CommentService,

    @inject(Component.OfferService)
    private readonly offerService: OfferService,

    @inject(Component.UserService)
    private readonly userService: UserService
  ) {
    super();

    this.addRoute({
      path: '/:offerId/comments',
      method: HttpMethod.Get,
      handler: this.index.bind(this),
      middlewares: [
        new ValidateObjectIdMiddleware('offerId'),
        new DocumentExistsMiddleware(
          this.offerService, 'Предложение', 'offerId'
        )
      ]
    });

    this.addRoute({
      path: '/:offerId/comments',
      method: HttpMethod.Post,
      handler: this.create.bind(this),
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateObjectIdMiddleware('offerId'),
        new ValidateDtoMiddleware(CreateCommentDto),
        new DocumentExistsMiddleware(
          this.offerService, 'Предложение', 'offerId'
        )
      ]
    });
  }

  private async toRdo(
    comment: CommentEntity
  ): Promise<CommentRdo> {
    const author = await this.userService.findById(
      comment.authorId
    );

    return plainToInstance(
      CommentRdo,
      {
        ...comment,
        author
      },
      { excludeExtraneousValues: true }
    );
  }

  public async index(
    req: Request,
    res: Response
  ): Promise<void> {
    const { offerId } = req.params;

    const comments = await this.commentService.findByOfferId(
      offerId
    );

    const response = await Promise.all(
      comments.map((comment) => this.toRdo(comment))
    );

    this.ok(res, response);
  }

  public async create(
    req: Request,
    res: Response
  ): Promise<void> {
    const { offerId } = req.params;
    const userId = res.locals.userId;

    if (typeof userId !== 'string') {
      throw new HttpError(
        StatusCodes.UNAUTHORIZED,
        'Пользователь не авторизован'
      );
    }

    const dto: CreateCommentDto = req.body;

    const comment = await this.commentService.create(
      dto,
      userId,
      offerId
    );

    this.created(res, await this.toRdo(comment));
  }
}
