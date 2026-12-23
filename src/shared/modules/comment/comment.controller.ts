import { inject, injectable } from 'inversify';
import type { Request, Response } from 'express';
import { plainToInstance } from 'class-transformer';

import { Controller } from '../../controller/controller.js';
import { HttpMethod } from '../../controller/http-method.enum.js';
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

import { getAuthenticatedUserId, PrivateRouteMiddleware } from '../../middleware/private-route.middleware.js';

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
      handler: this.getComments.bind(this),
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
      handler: this.createComment.bind(this),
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

  private async convertToCommentRdo(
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

  public async getComments(
    req: Request,
    res: Response
  ): Promise<void> {
    const { offerId } = req.params;

    const comments = await this.commentService.findByOfferId(
      offerId
    );

    const response = await Promise.all(
      comments.map((comment) => this.convertToCommentRdo(comment))
    );

    this.sendOk(res, response);
  }

  public async createComment(
    req: Request,
    res: Response
  ): Promise<void> {
    const { offerId } = req.params;
    const userId = getAuthenticatedUserId(res);

    const dto: CreateCommentDto = req.body;

    const comment = await this.commentService.create(
      dto,
      userId,
      offerId
    );

    this.sendCreated(res, await this.convertToCommentRdo(comment));
  }
}
