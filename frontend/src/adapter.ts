import { CityLocation } from './const';
import type { ApiUser, ApiOffer, ApiShortOffer, ApiComment } from './types/api.types';
import type { Offer, User, Comment } from './types/types';

const BACKEND_URL = 'http://localhost:4000';

const adaptImage = (image: string): string => {
  if (image.startsWith('http://') || image.startsWith('https://')) {
    return image;
  }

  return `/${image.replace(/^\/+/, '')}`;
};

const adaptAvatarUrl = (avatar: string | undefined): string => {
  if (!avatar) {
    return `${BACKEND_URL}/static/default-avatar.svg`;
  }

  if (avatar.startsWith('/static/')) {
    return `${BACKEND_URL}${avatar}`;
  }

  if (avatar.startsWith('img/') || avatar.startsWith('/img/')) {
    return adaptImage(avatar);
  }

  if (avatar.startsWith('http')) {
    return avatar;
  }

  return `${BACKEND_URL}/upload/${avatar}`;
};

export const adaptUser = (user: ApiUser): User => ({
  name: user.name,
  email: user.email,
  isPro: user.type === 'pro',
  avatarUrl: adaptAvatarUrl(user.avatar),
});

export const adaptShortOffer = (offer: ApiShortOffer): Offer => ({
  id: offer.id,
  title: offer.title,
  price: offer.price,
  rating: offer.rating,
  isPremium: offer.isPremium,
  isFavorite: offer.isFavorite,
  city: {
    name: offer.city,
    location: CityLocation[offer.city],
  },
  location: CityLocation[offer.city],
  previewImage: adaptImage(offer.previewImage),
  type: offer.housingType,
  bedrooms: 0,
  description: '',
  goods: [],
  host: {
    name: '',
    email: '',
    avatarUrl: '',
    isPro: false,
  },
  images: [],
  maxAdults: 0,
});

export const adaptOffer = (offer: ApiOffer): Offer => ({
  ...adaptShortOffer(offer),
  location: offer.location,
  bedrooms: offer.rooms,
  description: offer.description,
  goods: offer.amenities,
  host: adaptUser(offer.author),
  images: offer.images.map(adaptImage),
  maxAdults: offer.guests,
});

export const adaptComment = (comment: ApiComment): Comment => ({
  id: comment.id,
  comment: comment.text,
  date: comment.publicationDate,
  rating: comment.rating,
  user: adaptUser(comment.author),
});
