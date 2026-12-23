import { ValidateIf } from 'class-validator';

import { OfferFieldsDto } from './offer-fields.dto.js';

export class UpdateOfferDto extends OfferFieldsDto {
  @ValidateIf((_, value) => value !== undefined)
  declare public title?: OfferFieldsDto['title'];

  @ValidateIf((_, value) => value !== undefined)
  declare public description?: OfferFieldsDto['description'];

  @ValidateIf((_, value) => value !== undefined)
  declare public city?: OfferFieldsDto['city'];

  @ValidateIf((_, value) => value !== undefined)
  declare public previewImage?: OfferFieldsDto['previewImage'];

  @ValidateIf((_, value) => value !== undefined)
  declare public images?: OfferFieldsDto['images'];

  @ValidateIf((_, value) => value !== undefined)
  declare public isPremium?: OfferFieldsDto['isPremium'];

  @ValidateIf((_, value) => value !== undefined)
  declare public housingType?: OfferFieldsDto['housingType'];

  @ValidateIf((_, value) => value !== undefined)
  declare public rooms?: OfferFieldsDto['rooms'];

  @ValidateIf((_, value) => value !== undefined)
  declare public guests?: OfferFieldsDto['guests'];

  @ValidateIf((_, value) => value !== undefined)
  declare public price?: OfferFieldsDto['price'];

  @ValidateIf((_, value) => value !== undefined)
  declare public amenities?: OfferFieldsDto['amenities'];

  @ValidateIf((_, value) => value !== undefined)
  declare public location?: OfferFieldsDto['location'];
}
