import type { History } from 'history';
import type { AxiosInstance } from 'axios';
import { createAsyncThunk } from '@reduxjs/toolkit';

import type { UserAuth, Offer, Comment, CommentAuth, FavoriteAuth, UserRegister, NewOffer } from '../types/types';
import { ApiRoute, AppRoute, HttpCode } from '../const';
import { Token } from '../utils';
import type { ApiOffer, ApiShortOffer, ApiComment } from '../types/api.types';
import { adaptOffer, adaptShortOffer, adaptComment } from '../adapter';
import axios from 'axios';


type Extra = {
  api: AxiosInstance;
  history: History;
}

export const Action = {
  FETCH_OFFERS: 'offers/fetch',
  FETCH_OFFER: 'offer/fetch',
  POST_OFFER: 'offer/post-offer',
  EDIT_OFFER: 'offer/edit-offer',
  DELETE_OFFER: 'offer/delete-offer',
  FETCH_FAVORITE_OFFERS: 'offers/fetch-favorite',
  FETCH_PREMIUM_OFFERS: 'offers/fetch-premium',
  FETCH_COMMENTS: 'offer/fetch-comments',
  POST_COMMENT: 'offer/post-comment',
  POST_FAVORITE: 'offer/post-favorite',
  LOGIN_USER: 'user/login',
  LOGOUT_USER: 'user/logout',
  FETCH_USER_STATUS: 'user/fetch-status',
  REGISTER_USER: 'user/register'
};

export const fetchOffers = createAsyncThunk<Offer[], undefined, { extra: Extra }>(
  Action.FETCH_OFFERS,
  async (_, { extra }) => {
    const { api } = extra;
    const { data } = await api.get<ApiShortOffer[]>(ApiRoute.Offers);

    return data.map(adaptShortOffer);
  });

export const fetchFavoriteOffers = createAsyncThunk<Offer[], undefined, { extra: Extra }>(
  Action.FETCH_FAVORITE_OFFERS,
  async (_, { extra }) => {
    const { api } = extra;
    const { data } = await api.get<ApiShortOffer[]>(ApiRoute.Favorite);

    return data.map(adaptShortOffer);
  });

export const fetchOffer = createAsyncThunk<Offer, Offer['id'], { extra: Extra }>(
  Action.FETCH_OFFER,
  async (id, { extra }) => {
    const { api, history } = extra;

    try {
      const { data } = await api.get<ApiOffer>(
        `${ApiRoute.Offers}/${id}`
      );

      return adaptOffer(data);
    } catch (error) {
      if (
        axios.isAxiosError(error) &&
        error.response?.status === HttpCode.NotFound
      ) {
        history.push(AppRoute.NotFound);
      }

      return Promise.reject(error);
    }
  });

export const postOffer = createAsyncThunk<void, NewOffer, { extra: Extra }>(
  Action.POST_OFFER,
  async (newOffer, { extra }) => {
    const { api, history } = extra;

    const payload = {
      title: newOffer.title,
      description: newOffer.description,
      city: newOffer.city.name,
      previewImage: newOffer.previewImage,
      images: newOffer.images,
      isPremium: newOffer.isPremium,
      rating: 1,
      housingType: newOffer.type,
      rooms: newOffer.bedrooms,
      guests: newOffer.maxAdults,
      price: newOffer.price,
      amenities: newOffer.goods,
      location: newOffer.location,
    };

    const { data } = await api.post<ApiOffer>(
      ApiRoute.Offers,
      payload
    );

    history.push(`${AppRoute.Property}/${data.id}`);
  });

export const editOffer = createAsyncThunk<void, Offer, { extra: Extra }>(
  Action.EDIT_OFFER,
  async (offer, { extra, dispatch }) => {
    const { api, history } = extra;

    const payload = {
      title: offer.title,
      description: offer.description,
      city: offer.city.name,
      previewImage: offer.previewImage,
      images: offer.images,
      isPremium: offer.isPremium,
      housingType: offer.type,
      rooms: offer.bedrooms,
      guests: offer.maxAdults,
      price: offer.price,
      amenities: offer.goods,
      location: offer.location,
    };

    await api.patch<ApiOffer>(
      `${ApiRoute.Offers}/${offer.id}`,
      payload
    );

    await dispatch(fetchOffers()).unwrap();
    await dispatch(fetchOffer(offer.id)).unwrap();

    history.push(`${AppRoute.Property}/${offer.id}`);
  });

export const deleteOffer = createAsyncThunk<void, string, { extra: Extra }>(
  Action.DELETE_OFFER,
  async (id, { extra, dispatch }) => {
    const { api, history } = extra;

    await api.delete(`${ApiRoute.Offers}/${id}`);

    await dispatch(fetchOffers()).unwrap();
    await dispatch(fetchFavoriteOffers()).unwrap();

    history.push(AppRoute.Root);
  });

export const fetchPremiumOffers = createAsyncThunk<Offer[], string, { extra: Extra }>(
  Action.FETCH_PREMIUM_OFFERS,
  async (cityName, { extra }) => {
    const { api } = extra;

    const { data } = await api.get<ApiShortOffer[]>(
      ApiRoute.Premium,
      { params: { city: cityName } }
    );

    return data.map(adaptShortOffer);
  });

export const fetchComments = createAsyncThunk<Comment[], Offer['id'], { extra: Extra }>(
  Action.FETCH_COMMENTS,
  async (id, { extra }) => {
    const { api } = extra;

    const { data } = await api.get<ApiComment[]>(
      `${ApiRoute.Offers}/${id}/comments`
    );

    return data.map(adaptComment);
  });

export const fetchUserStatus = createAsyncThunk<UserAuth['email'], undefined, { extra: Extra }>(
  Action.FETCH_USER_STATUS,
  async (_, { extra }) => {
    const { api } = extra;

    if (!Token.get()) {
      throw new Error('Пользователь не авторизован');
    }

    try {
      const { data } = await api.get<{ email: string }>(
        ApiRoute.Login
      );

      return data.email;
    } catch (error) {
      if (Token.get()) {
        Token.drop();
      }

      return Promise.reject(error);
    }
  });

export const loginUser = createAsyncThunk<UserAuth['email'], UserAuth, { extra: Extra }>(
  Action.LOGIN_USER,
  async ({ email, password }, { extra, dispatch }) => {
    const { api, history } = extra;

    const { data } = await api.post<{ token: string }>(
      ApiRoute.Login,
      { email, password }
    );

    Token.save(data.token);

    await Promise.all([
      dispatch(fetchOffers()),
      dispatch(fetchFavoriteOffers()),
    ]);

    history.push(AppRoute.Root);

    return email;
  }
);

export const logoutUser = createAsyncThunk<void, undefined, { extra: Extra }>(
  Action.LOGOUT_USER,
  async () => {
    Token.drop();
  });

export const registerUser = createAsyncThunk<void, UserRegister, { extra: Extra }>(
  Action.REGISTER_USER,
  async ({ email, password, name, avatar, isPro }, { extra }) => {
    const { api, history } = extra;

    await api.post(ApiRoute.Register, {
      email,
      password,
      name,
      type: isPro ? 'pro' : 'regular',
    });

    if (avatar instanceof File && avatar.size > 0) {
      const { data } = await api.post<{ token: string }>(
        ApiRoute.Login,
        { email, password }
      );

      const payload = new FormData();
      payload.append('avatar', avatar);

      await api.post(ApiRoute.Avatar, payload, {
        headers: {
          Authorization: `Bearer ${data.token}`,
        },
      });
    }

    history.push(AppRoute.Login);
  });


export const postComment = createAsyncThunk<Comment[], CommentAuth, { extra: Extra }>(
  Action.POST_COMMENT,
  async ({ id, comment, rating }, { extra }) => {
    const { api } = extra;

    await api.post<ApiComment>(
      `${ApiRoute.Offers}/${id}/comments`,
      {
        text: comment,
        rating,
      }
    );

    const { data } = await api.get<ApiComment[]>(
      `${ApiRoute.Offers}/${id}/comments`
    );

    return data.map(adaptComment);
  });

export const postFavorite = createAsyncThunk<Offer, FavoriteAuth, { extra: Extra }>(
  Action.POST_FAVORITE,
  async ({ id, status }, { extra }) => {
    const { api, history } = extra;

    try {
      const url = `${ApiRoute.Offers}/${id}/favorite`;

      if (status === 1) {
        await api.post(url);
      } else {
        await api.delete(url);
      }

      const { data } = await api.get<ApiOffer>(
        `${ApiRoute.Offers}/${id}`
      );

      return adaptOffer(data);
    } catch (error) {
      if (
        axios.isAxiosError(error) &&
        error.response?.status === HttpCode.NoAuth
      ) {
        history.push(AppRoute.Login);
      }

      return Promise.reject(error);
    }
  });

