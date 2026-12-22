import {
  ValidateIf,
  IsObject,
  IsString,
  Length,
  IsIn,
  IsBoolean,
  IsInt,
  IsArray,
  ArrayMinSize,
  ArrayMaxSize,
  Min,
  Max,
  IsNumber,
  ValidateNested
} from 'class-validator';

import { Type } from 'class-transformer';

import type { Amenity } from '../../../../types/amenity.type.js';
import type { City } from '../../../../types/city.type.js';
import type { HousingType } from '../../../../types/housing-type.type.js';
import type { Location } from '../../../../types/location.type.js';

class LocationDto implements Location {
  @IsNumber()
  @Min(-90)
  @Max(90)
  public latitude!: number;

  @IsNumber()
  @Min(-180)
  @Max(180)
  public longitude!: number;
}

export class UpdateOfferDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @Length(10, 100)
  public title?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @Length(20, 1024)
  public description?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsIn([
    'Paris',
    'Cologne',
    'Brussels',
    'Amsterdam',
    'Hamburg',
    'Dusseldorf'
  ])
  public city?: City;

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  public previewImage?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsArray()
  @ArrayMinSize(6)
  @ArrayMaxSize(6)
  @IsString({ each: true })
  public images?: string[];

  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  public isPremium?: boolean;

  @ValidateIf((_, value) => value !== undefined)
  @IsIn(['apartment', 'house', 'room', 'hotel'])
  public housingType?: HousingType;

  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(1)
  @Max(8)
  public rooms?: number;

  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(1)
  @Max(10)
  public guests?: number;

  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(100)
  @Max(100000)
  public price?: number;

  @ValidateIf((_, value) => value !== undefined)
  @IsArray()
  @ArrayMinSize(1)
  @IsIn([
    'Breakfast',
    'Air conditioning',
    'Laptop friendly workspace',
    'Baby seat',
    'Washer',
    'Towels',
    'Fridge'
  ], { each: true })
  public amenities?: Amenity[];

  @ValidateIf((_, value) => value !== undefined)
  @IsObject()
  @ValidateNested()
  @Type(() => LocationDto)
  public location?: LocationDto;
}
