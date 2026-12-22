import { inject, injectable } from 'inversify';
import type { Request, Response } from 'express';
import { plainToInstance } from 'class-transformer';
import { StatusCodes } from 'http-status-codes';

import { Controller } from '../../controller/controller.js';
import { HttpMethod } from '../../controller/http-method.enum.js';
import { HttpError } from '../../errors/http-error.js';
import { Component } from '../../../types/component.enum.js';

import type { OfferService } from './offer.service.interface.js';
import type { OfferDocument } from './offer.model.js';
import { CreateOfferDto } from './dto/create-offer.dto.js';
import { UpdateOfferDto } from './dto/update-offer.dto.js';

import { OfferShortRdo } from './rdo/offer-short.rdo.js';
import { OfferRdo } from './rdo/offer.rdo.js';

import { ValidateObjectIdMiddleware } from '../../middleware/validate-object-id.middleware.js';
import { ValidateDtoMiddleware } from '../../middleware/validate-dto.middleware.js';

import { DocumentExistsMiddleware } from '../../middleware/document-exists.middleware.js';
import { PrivateRouteMiddleware } from '../../middleware/private-route.middleware.js';

@injectable()
export class OfferController extends Controller {
  constructor(
    @inject(Component.OfferService)
    private readonly offerService: OfferService
  ) {
    super();

    this.addRoute({
      path: '/',
      method: HttpMethod.Get,
      handler: this.index.bind(this)
    });

    this.addRoute({
      path: '/',
      method: HttpMethod.Post,
      handler: this.create.bind(this),
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateDtoMiddleware(CreateOfferDto)
      ]
    });

    this.addRoute({
      path: '/premium',
      method: HttpMethod.Get,
      handler: this.premium.bind(this)
    });

    this.addRoute({
      path: '/favorites',
      method: HttpMethod.Get,
      handler: this.favorites.bind(this),
      middlewares: [
        new PrivateRouteMiddleware()
      ]
    });

    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Get,
      handler: this.show.bind(this),
      middlewares: [
        new ValidateObjectIdMiddleware('offerId'),
        new DocumentExistsMiddleware(
          this.offerService, 'Предложение', 'offerId'
        )
      ]
    });

    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Patch,
      handler: this.update.bind(this),
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateObjectIdMiddleware('offerId'),
        new ValidateDtoMiddleware(UpdateOfferDto),
        new DocumentExistsMiddleware(
          this.offerService, 'Предложение', 'offerId'
        )
      ]
    });

    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Delete,
      handler: this.delete.bind(this),
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateObjectIdMiddleware('offerId'),
        new DocumentExistsMiddleware(
          this.offerService, 'Предложение', 'offerId'
        )
      ]
    });

    this.addRoute({
      path: '/:offerId/favorite',
      method: HttpMethod.Post,
      handler: this.addFavorite.bind(this),
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateObjectIdMiddleware('offerId'),
        new DocumentExistsMiddleware(
          this.offerService, 'Предложение', 'offerId'
        )
      ]
    });

    this.addRoute({
      path: '/:offerId/favorite',
      method: HttpMethod.Delete,
      handler: this.removeFavorite.bind(this),
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateObjectIdMiddleware('offerId'),
        new DocumentExistsMiddleware(
          this.offerService, 'Предложение', 'offerId'
        )
      ]
    });
  }

  private toShortRdo(
    offers: OfferDocument[],
    userId?: string
  ): OfferShortRdo[] {
    return plainToInstance(
      OfferShortRdo,
      offers.map((offer) => ({
        ...offer.toJSON(),
        id: offer._id.toString(),
        isFavorite: userId !== undefined &&
          (offer.favoriteUserIds ?? []).includes(userId)
      })),
      { excludeExtraneousValues: true }
    );
  }

  private toRdo(
    offer: OfferDocument,
    userId?: string
  ): OfferRdo {
    return plainToInstance(
      OfferRdo,
      {
        ...offer.toJSON(),
        id: offer._id.toString(),
        isFavorite: userId !== undefined &&
          (offer.favoriteUserIds ?? []).includes(userId)
      },
      { excludeExtraneousValues: true }
    );
  }

  private getUserId(res: Response): string {
    const userId = res.locals.userId;

    if (typeof userId !== 'string') {
      throw new HttpError(
        StatusCodes.UNAUTHORIZED,
        'Пользователь не авторизован'
      );
    }

    return userId;
  }

  private async checkOwner(
    offerId: string,
    userId: string
  ): Promise<void> {
    if (!await this.offerService.isOwner(offerId, userId)) {
      throw new HttpError(
        StatusCodes.FORBIDDEN,
        'Недостаточно прав'
      );
    }
  }

  public async index(
    req: Request,
    res: Response
  ): Promise<void> {
    const rawLimit = req.query.limit;

    if (
      rawLimit !== undefined &&
      (typeof rawLimit !== 'string' || !/^\d+$/.test(rawLimit))
    ) {
      throw new HttpError(
        StatusCodes.BAD_REQUEST,
        'Некорректное количество предложений'
      );
    }

    const limit = Number(rawLimit ?? 60);

    if (!Number.isSafeInteger(limit) || limit <= 0) {
      throw new HttpError(
        StatusCodes.BAD_REQUEST,
        'Некорректное количество предложений'
      );
    }

    const offers = await this.offerService.find(limit);

    this.ok(
      res,
      this.toShortRdo(offers, res.locals.userId)
    );
  }

  public async show(
    req: Request,
    res: Response
  ): Promise<void> {
    const { offerId } = req.params;

    const offer = await this.offerService.findById(offerId);

    if (offer === null) {
      throw new HttpError(
        StatusCodes.NOT_FOUND,
        'Предложение не найдено'
      );
    }

    this.ok(
      res,
      this.toRdo(offer, res.locals.userId)
    );
  }

  public async create(
    req: Request,
    res: Response
  ): Promise<void> {
    const userId = this.getUserId(res);
    const dto: CreateOfferDto = req.body;

    const offer = await this.offerService.create(
      dto,
      userId
    );

    this.created(res, this.toRdo(offer, userId));
  }

  public async update(
    req: Request,
    res: Response
  ): Promise<void> {
    const userId = this.getUserId(res);
    const { offerId } = req.params;

    await this.checkOwner(offerId, userId);

    const dto: UpdateOfferDto = req.body;

    const offer = await this.offerService.updateById(
      offerId,
      dto
    );

    if (offer === null) {
      throw new HttpError(
        StatusCodes.NOT_FOUND,
        'Предложение не найдено'
      );
    }

    this.ok(res, this.toRdo(offer, userId));
  }

  public async delete(
    req: Request,
    res: Response
  ): Promise<void> {
    const userId = this.getUserId(res);
    const { offerId } = req.params;

    await this.checkOwner(offerId, userId);

    await this.offerService.deleteById(offerId);

    this.noContent(res);
  }

  public async premium(
    req: Request,
    res: Response
  ): Promise<void> {
    const city = req.query.city;

    if (
      city !== 'Paris' &&
      city !== 'Cologne' &&
      city !== 'Brussels' &&
      city !== 'Amsterdam' &&
      city !== 'Hamburg' &&
      city !== 'Dusseldorf'
    ) {
      throw new HttpError(
        StatusCodes.BAD_REQUEST,
        'Неизвестный город'
      );
    }

    const offers =
      await this.offerService.findPremiumByCity(city);

    this.ok(
      res,
      this.toShortRdo(offers, res.locals.userId)
    );
  }

  public async favorites(
    _req: Request,
    res: Response
  ): Promise<void> {
    const userId = this.getUserId(res);

    const offers =
      await this.offerService.findFavorites(userId);

    this.ok(res, this.toShortRdo(offers, userId));
  }

  public async addFavorite(
    req: Request,
    res: Response
  ): Promise<void> {
    const userId = this.getUserId(res);
    const { offerId } = req.params;

    await this.offerService.changeFavoriteStatus(
      offerId,
      userId,
      true
    );

    this.ok(res, { isFavorite: true });
  }

  public async removeFavorite(
    req: Request,
    res: Response
  ): Promise<void> {
    const userId = this.getUserId(res);
    const { offerId } = req.params;

    await this.offerService.changeFavoriteStatus(
      offerId,
      userId,
      false
    );

    this.ok(res, { isFavorite: false });
  }
}
