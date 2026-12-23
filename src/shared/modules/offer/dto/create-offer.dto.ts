import { IsNumber, Min, Max } from 'class-validator';

import { OfferFieldsDto } from './offer-fields.dto.js';

export class CreateOfferDto extends OfferFieldsDto {
  declare public title: NonNullable<OfferFieldsDto['title']>;
  declare public description: NonNullable<OfferFieldsDto['description']>;
  declare public city: NonNullable<OfferFieldsDto['city']>;
  declare public previewImage: NonNullable<OfferFieldsDto['previewImage']>;
  declare public images: NonNullable<OfferFieldsDto['images']>;
  declare public isPremium: NonNullable<OfferFieldsDto['isPremium']>;
  declare public housingType: NonNullable<OfferFieldsDto['housingType']>;
  declare public rooms: NonNullable<OfferFieldsDto['rooms']>;
  declare public guests: NonNullable<OfferFieldsDto['guests']>;
  declare public price: NonNullable<OfferFieldsDto['price']>;
  declare public amenities: NonNullable<OfferFieldsDto['amenities']>;
  declare public location: NonNullable<OfferFieldsDto['location']>;

  @IsNumber({ maxDecimalPlaces: 1 })
  @Min(1)
  @Max(5)
  public rating!: number;
}
