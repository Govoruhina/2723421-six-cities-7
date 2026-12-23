import { injectable } from 'inversify';

import type { City } from '../../../types/city.type.js';

import type { OfferService } from './offer.service.interface.js';
import type { CreateOfferDto } from './dto/create-offer.dto.js';
import type { UpdateOfferDto } from './dto/update-offer.dto.js';
import type { OfferDocument } from './offer.model.js';
import { OfferModel } from './offer.model.js';
import { CommentModel } from '../comment/comment.model.js';

@injectable()
export class DefaultOfferService implements OfferService {
  public async create(
    dto: CreateOfferDto,
    authorId: string,
    publicationDate = new Date()
  ): Promise<OfferDocument> {
    const offer = await OfferModel.create({
      ...dto,
      publicationDate,
      isFavorite: false,
      author: authorId,
      commentCount: 0
    });

    return offer.populate('author');
  }

  public async findById(
    id: string
  ): Promise<OfferDocument | null> {
    return OfferModel
      .findById(id)
      .populate('author');
  }

  public async find(limit = 60) {
    return OfferModel
      .find()
      .sort({ publicationDate: -1 })
      .limit(limit);
  }

  public async findPremiumByCity(
    city: City
  ): Promise<OfferDocument[]> {
    return OfferModel
      .find({
        city,
        isPremium: true
      })
      .sort({ publicationDate: -1 })
      .limit(3);
  }

  public async findFavorites(
    userId: string
  ): Promise<OfferDocument[]> {
    return OfferModel
      .find({ favoriteUserIds: userId })
      .sort({ publicationDate: -1 });
  }

  public async updateById(
    id: string,
    dto: UpdateOfferDto
  ): Promise<OfferDocument | null> {
    const {
      title,
      description,
      city,
      previewImage,
      images,
      isPremium,
      housingType,
      rooms,
      guests,
      price,
      amenities,
      location
    } = dto;

    return OfferModel
      .findByIdAndUpdate(
        id,
        {
          title,
          description,
          city,
          previewImage,
          images,
          isPremium,
          housingType,
          rooms,
          guests,
          price,
          amenities,
          location
        },
        { new: true, runValidators: true }
      )
      .populate('author');
  }

  public async deleteById(id: string): Promise<void> {
    await OfferModel.findByIdAndDelete(id);

    await CommentModel.deleteMany({
      offerId: id
    });
  }

  public async changeFavoriteStatus(
    id: string,
    userId: string,
    isFavorite: boolean
  ): Promise<void> {
    if (isFavorite) {
      await OfferModel.findByIdAndUpdate(id, {
        $addToSet: { favoriteUserIds: userId }
      });

      return;
    }

    await OfferModel.findByIdAndUpdate(id, {
      $pull: { favoriteUserIds: userId }
    });
  }

  public async isOwner(
    id: string,
    userId: string
  ): Promise<boolean> {
    const offer = await OfferModel.exists({
      _id: id,
      author: userId
    });

    return offer !== null;
  }

  public async exists(id: string): Promise<boolean> {
    const offer = await OfferModel.exists({ _id: id });

    return offer !== null;
  }
}
