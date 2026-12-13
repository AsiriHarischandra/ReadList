import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  AuthUser,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
} from '../types/auth.types';

const DUMMYJSON_BASE_URL = 'https://dummyjson.com';

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({
    baseUrl: DUMMYJSON_BASE_URL,
    prepareHeaders: headers => {
      headers.set('Content-Type', 'application/json');
      return headers;
    },
  }),
  endpoints: builder => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: credentials => ({
        url: '/auth/login',
        method: 'POST',
        body: {
          username: credentials.username,
          password: credentials.password,
          expiresInMins: credentials.expiresInMins ?? 60,
        },
      }),
    }),

    register: builder.mutation<RegisterResponse, RegisterRequest>({
      query: payload => ({
        url: '/users/add',
        method: 'POST',
        body: payload,
      }),
    }),

    getCurrentUser: builder.query<AuthUser, string>({
      query: accessToken => ({
        url: '/auth/me',
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }),
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation } = authApi;
