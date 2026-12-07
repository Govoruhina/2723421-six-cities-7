import { Expose, Type } from 'class-transformer';

import type { Amenity } from '../../../../types/amenity.type.js';
import type { Location } from '../../../../types/location.type.js';
import { UserRdo } from '../../user/rdo/user.rdo.js';
import { OfferShortRdo } from './offer-short.rdo.js';

export class OfferRdo extends OfferShortRdo {
  @Expose()
  public description!: string;

  @Expose()
  public images!: string[];

  @Expose()
  public rooms!: number;

  @Expose()
  public guests!: number;

  @Expose()
  public amenities!: Amenity[];

  @Expose()
  @Type(() => UserRdo)
  public author!: UserRdo;

  @Expose()
  public location!: Location;
}
