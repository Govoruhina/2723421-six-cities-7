import type { CityName, Location, Type } from './types';

export type ApiUser = {
  name: string;
  email: string;
  avatar?: string;
  type: 'regular' | 'pro';
};

export type ApiShortOffer = {
  id: string;
  title: string;
  price: number;
  rating: number;
  housingType: Type;
  isPremium: boolean;
  isFavorite: boolean;
  city: CityName;
  previewImage: string;
  publicationDate: string;
  commentCount: number;
};

export type ApiOffer = ApiShortOffer & {
  description: string;
  images: string[];
  rooms: number;
  guests: number;
  amenities: string[];
  author: ApiUser;
  location: Location;
};

export type ApiComment = {
  id: string;
  text: string;
  publicationDate: string;
  rating: number;
  author: ApiUser;
};
