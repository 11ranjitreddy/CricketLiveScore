// src/features/auth/authSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { UserSession } from '../../types';

interface AuthState {
  session: UserSession | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  session: null,
  isLoading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setSession: (state, action: PayloadAction<UserSession | null>) => {
      state.session = action.payload;
      if (action.payload) {
        localStorage.setItem('cricket_session', JSON.stringify(action.payload));
      } else {
        localStorage.removeItem('cricket_session');
      }
    },
    loadSessionFromStorage: (state) => {
      const stored = localStorage.getItem('cricket_session');
      if (stored) {
        try {
          state.session = JSON.parse(stored);
        } catch {
          localStorage.removeItem('cricket_session');
        }
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setLoading,
  setError,
  setSession,
  loadSessionFromStorage,
  clearError,
} = authSlice.actions;

export default authSlice.reducer;