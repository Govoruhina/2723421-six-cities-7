import {
  IsString,
  IsObject,
  Length,
  IsIn,
  IsBoolean,
  IsNumber,
  IsInt,
  IsArray,
  ArrayMinSize,
  ArrayMaxSize,
  Min,
  Max,
  ValidateNested,
  IsDefined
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

export class CreateOfferDto {
  @IsString()
  @Length(10, 100)
  public title!: string;

  @IsString()
  @Length(20, 1024)
  public description!: string;

  @IsIn([
    'Paris',
    'Cologne',
    'Brussels',
    'Amsterdam',
    'Hamburg',
    'Dusseldorf'
  ])
  public city!: City;

  @IsString()
  public previewImage!: string;

  @IsArray()
  @ArrayMinSize(6)
  @ArrayMaxSize(6)
  @IsString({ each: true })
  public images!: string[];

  @IsBoolean()
  public isPremium!: boolean;

  @IsNumber({ maxDecimalPlaces: 1 })
  @Min(1)
  @Max(5)
  public rating!: number;

  @IsIn(['apartment', 'house', 'room', 'hotel'])
  public housingType!: HousingType;

  @IsInt()
  @Min(1)
  @Max(8)
  public rooms!: number;

  @IsInt()
  @Min(1)
  @Max(10)
  public guests!: number;

  @IsInt()
  @Min(100)
  @Max(100000)
  public price!: number;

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
  public amenities!: Amenity[];

  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => LocationDto)
  public location!: LocationDto;
}
