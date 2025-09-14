// src/services/api.ts
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { UserSession, Team, Match, Player, ApiResponse } from '../types';

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://api.cricket-live.com/v1',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as any)?.auth?.session?.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      headers.set('x-api-version', '1');
      return headers;
    },
  }),
  tagTypes: ['User', 'Team', 'Match', 'Player', 'Auth'],
  endpoints: (builder) => ({
    // Auth endpoints
    requestOtp: builder.mutation<
      { requestId: string; expiresIn: number },
      { mobile: string }
    >({
      query: (body) => ({
        url: '/auth/request-otp',
        method: 'POST',
        body,
      }),
    }),

    verifyOtp: builder.mutation<UserSession, { requestId: string; code: string }>({
      query: (body) => ({
        url: '/auth/verify-otp',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Auth'],
    }),

    logout: builder.mutation<{ success: boolean }, void>({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
      invalidatesTags: ['Auth'],
    }),

    // Team endpoints
    getTeams: builder.query<Team[], { search?: string; league?: string } | void>({
      query: (params = {}) => ({
        url: '/teams',
        params,
      }),
      providesTags: ['Team'],
    }),

    getTeam: builder.query<Team, string>({
      query: (id) => `/teams/${id}`,
      providesTags: (result, error, id) => [{ type: 'Team', id }],
    }),

    createTeam: builder.mutation<Team, Partial<Team>>({
      query: (team) => ({
        url: '/teams',
        method: 'POST',
        body: team,
      }),
      invalidatesTags: ['Team'],
    }),

    // Match endpoints
    getMatches: builder.query<Match[], { status?: string; teamId?: string } | void>({
      query: (params = {}) => ({
        url: '/matches',
        params,
      }),
      providesTags: ['Match'],
    }),

    getMatch: builder.query<Match, string>({
      query: (id) => `/matches/${id}`,
      providesTags: (result, error, id) => [{ type: 'Match', id }],
    }),

    createMatch: builder.mutation<Match, Partial<Match>>({
      query: (match) => ({
        url: '/matches',
        method: 'POST',
        body: match,
      }),
      invalidatesTags: ['Match'],
    }),

    updateMatchEvent: builder.mutation<
      { success: boolean },
      { matchId: string; event: Partial<MatchEvent> }
    >({
      query: ({ matchId, event }) => ({
        url: `/matches/${matchId}/events`,
        method: 'POST',
        body: event,
      }),
      invalidatesTags: (result, error, { matchId }) => [
        { type: 'Match', id: matchId },
      ],
    }),

    // Player endpoints
    getPlayers: builder.query<Player[], { teamId?: string; search?: string } | void>({
      query: (params = {}) => ({
        url: '/players',
        params,
      }),
      providesTags: ['Player'],
    }),

    createPlayer: builder.mutation<Player, Partial<Player>>({
      query: (player) => ({
        url: '/players',
        method: 'POST',
        body: player,
      }),
      invalidatesTags: ['Player'],
    }),
  }),
});

export const {
  useRequestOtpMutation,
  useVerifyOtpMutation,
  useLogoutMutation,
  useGetTeamsQuery,
  useGetTeamQuery,
  useCreateTeamMutation,
  useGetMatchesQuery,
  useGetMatchQuery,
  useCreateMatchMutation,
  useUpdateMatchEventMutation,
  useGetPlayersQuery,
  useCreatePlayerMutation,
} = api;