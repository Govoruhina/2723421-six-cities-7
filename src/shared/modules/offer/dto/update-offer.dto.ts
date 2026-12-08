import {
  IsOptional,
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
  @IsOptional()
  @IsString()
  @Length(10, 100)
  public title?: string;

  @IsOptional()
  @IsString()
  @Length(20, 1024)
  public description?: string;

  @IsOptional()
  @IsIn([
    'Paris',
    'Cologne',
    'Brussels',
    'Amsterdam',
    'Hamburg',
    'Dusseldorf'
  ])
  public city?: City;

  @IsOptional()
  @IsString()
  public previewImage?: string;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(6)
  @ArrayMaxSize(6)
  @IsString({ each: true })
  public images?: string[];

  @IsOptional()
  @IsBoolean()
  public isPremium?: boolean;

  @IsOptional()
  @IsIn(['apartment', 'house', 'room', 'hotel'])
  public housingType?: HousingType;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(8)
  public rooms?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10)
  public guests?: number;

  @IsOptional()
  @IsInt()
  @Min(100)
  @Max(100000)
  public price?: number;

  @IsOptional()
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

  @IsOptional()
  @ValidateNested()
  @Type(() => LocationDto)
  public location?: LocationDto;
}
