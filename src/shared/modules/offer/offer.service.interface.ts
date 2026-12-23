import type { City } from '../../../types/city.type.js';
import type { OfferDocument } from './offer.model.js';
import type { CreateOfferDto } from './dto/create-offer.dto.js';
import type { UpdateOfferDto } from './dto/update-offer.dto.js';
import type { DocumentExists } from '../../middleware/document-exists.interface.js';

export interface OfferService extends DocumentExists {
  create(
    dto: CreateOfferDto,
    authorId: string,
    publicationDate?: Date
  ): Promise<OfferDocument>;

  findById(id: string): Promise<OfferDocument | null>;

  find(limit?: number): Promise<OfferDocument[]>;

  findPremiumByCity(city: City): Promise<OfferDocument[]>;

  findFavorites(userId: string): Promise<OfferDocument[]>;

  updateById(
    id: string,
    dto: UpdateOfferDto
  ): Promise<OfferDocument | null>;

  deleteById(id: string): Promise<void>;

  isOwner(id: string, userId: string): Promise<boolean>;

  changeFavoriteStatus(
    id: string,
    userId: string,
    isFavorite: boolean
  ): Promise<void>;
}
