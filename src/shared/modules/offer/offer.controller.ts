import { inject, injectable } from 'inversify';
import type { Request, Response } from 'express';
import { plainToInstance } from 'class-transformer';
import { StatusCodes } from 'http-status-codes';

import { Controller } from '../../controller/controller.js';
import { HttpMethod } from '../../controller/http-method.enum.js';
import { HttpError } from '../../errors/http-error.js';
import { CITIES } from '../../../types/city.type.js';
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
import { getAuthenticatedUserId, PrivateRouteMiddleware } from '../../middleware/private-route.middleware.js';

function serializeOffer(offer: OfferDocument, userId?: string) {
  return {
    ...offer.toJSON(),
    id: offer._id.toString(),
    isFavorite: userId !== undefined &&
      (offer.favoriteUserIds ?? []).includes(userId)
  };
}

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
      handler: this.getOffers.bind(this)
    });

    this.addRoute({
      path: '/',
      method: HttpMethod.Post,
      handler: this.createOffer.bind(this),
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateDtoMiddleware(CreateOfferDto)
      ]
    });

    this.addRoute({
      path: '/premium',
      method: HttpMethod.Get,
      handler: this.getPremiumOffers.bind(this)
    });

    this.addRoute({
      path: '/favorites',
      method: HttpMethod.Get,
      handler: this.getFavoriteOffers.bind(this),
      middlewares: [
        new PrivateRouteMiddleware()
      ]
    });

    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Get,
      handler: this.getOffer.bind(this),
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
      handler: this.updateOffer.bind(this),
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
      handler: this.deleteOffer.bind(this),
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

  private convertToShortRdos(
    offers: OfferDocument[],
    userId?: string
  ): OfferShortRdo[] {
    return plainToInstance(
      OfferShortRdo,
      offers.map((offer) => serializeOffer(offer, userId)),
      { excludeExtraneousValues: true }
    );
  }

  private convertToOfferRdo(
    offer: OfferDocument,
    userId?: string
  ): OfferRdo {
    return plainToInstance(
      OfferRdo,
      serializeOffer(offer, userId),
      { excludeExtraneousValues: true }
    );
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

  public async getOffers(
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

    this.sendOk(
      res,
      this.convertToShortRdos(offers, res.locals.userId)
    );
  }

  public async getOffer(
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

    this.sendOk(
      res,
      this.convertToOfferRdo(offer, res.locals.userId)
    );
  }

  public async createOffer(
    req: Request,
    res: Response
  ): Promise<void> {
    const userId = getAuthenticatedUserId(res);
    const dto: CreateOfferDto = req.body;

    const offer = await this.offerService.create(
      dto,
      userId
    );

    this.sendCreated(res, this.convertToOfferRdo(offer, userId));
  }

  public async updateOffer(
    req: Request,
    res: Response
  ): Promise<void> {
    const userId = getAuthenticatedUserId(res);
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

    this.sendOk(res, this.convertToOfferRdo(offer, userId));
  }

  public async deleteOffer(
    req: Request,
    res: Response
  ): Promise<void> {
    const userId = getAuthenticatedUserId(res);
    const { offerId } = req.params;

    await this.checkOwner(offerId, userId);

    await this.offerService.deleteById(offerId);

    this.sendNoContent(res);
  }

  public async getPremiumOffers(
    req: Request,
    res: Response
  ): Promise<void> {
    const city = CITIES.find((name) => name === req.query.city);

    if (city === undefined) {
      throw new HttpError(
        StatusCodes.BAD_REQUEST,
        'Неизвестный город'
      );
    }

    const offers =
      await this.offerService.findPremiumByCity(city);

    this.sendOk(
      res,
      this.convertToShortRdos(offers, res.locals.userId)
    );
  }

  public async getFavoriteOffers(
    _req: Request,
    res: Response
  ): Promise<void> {
    const userId = getAuthenticatedUserId(res);

    const offers =
      await this.offerService.findFavorites(userId);

    this.sendOk(res, this.convertToShortRdos(offers, userId));
  }

  public async addFavorite(
    req: Request,
    res: Response
  ): Promise<void> {
    const userId = getAuthenticatedUserId(res);
    const { offerId } = req.params;

    await this.offerService.changeFavoriteStatus(
      offerId,
      userId,
      true
    );

    this.sendOk(res, { isFavorite: true });
  }

  public async removeFavorite(
    req: Request,
    res: Response
  ): Promise<void> {
    const userId = getAuthenticatedUserId(res);
    const { offerId } = req.params;

    await this.offerService.changeFavoriteStatus(
      offerId,
      userId,
      false
    );

    this.sendOk(res, { isFavorite: false });
  }
}
