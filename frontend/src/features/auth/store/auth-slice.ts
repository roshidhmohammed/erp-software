import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import { authService } from "../services/auth.service";
import type {
  AuthState,
  AuthUser,
  LoginPayload,
  RegisterPayload,
} from "../types/auth.types";

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  isInitialized: false,
};
export const restoreSession = createAsyncThunk(
  "auth/restore",
  async (portal: AuthUser["role"]) => authService.me(portal),
);
export const signIn = createAsyncThunk(
  "auth/signIn",
  async ({ payload, portal }: { payload: LoginPayload; portal: AuthUser["role"] }) =>
    authService.login(payload, portal),
);
export const signUp = createAsyncThunk(
  "auth/signUp",
  async (payload: RegisterPayload) => authService.register(payload),
);
export const signOut = createAsyncThunk(
  "auth/signOut",
  async (portal: AuthUser["role"]) => {
    await authService.logout(portal);
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<AuthUser | null>) {
      state.user = action.payload;
      state.isAuthenticated = Boolean(action.payload);
    },
  },
  extraReducers(builder) {
    builder
      .addCase(restoreSession.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        if (state.isAuthenticated && state.user) {
          state.isLoading = false;
          state.isInitialized = true;
          return;
        }
        state.user = action.payload;
        state.isAuthenticated = Boolean(action.payload);
        state.isLoading = false;
        state.isInitialized = true;
      })
      .addCase(restoreSession.rejected, (state) => {
        if (!state.isAuthenticated || !state.user) {
          state.user = null;
          state.isAuthenticated = false;
        }
        state.isLoading = false;
        state.isInitialized = true;
      })
      .addCase(signIn.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(signIn.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.isLoading = false;
        state.isInitialized = true;
      })
      .addCase(signIn.rejected, (state) => {
        state.isLoading = false;
      })
      .addCase(signUp.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(signUp.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.isLoading = false;
        state.isInitialized = true;
      })
      .addCase(signUp.rejected, (state) => {
        state.isLoading = false;
      })
      .addCase(signOut.fulfilled, () => ({
        ...initialState,
        isInitialized: true,
      }))
      .addCase(signOut.rejected, () => ({
        ...initialState,
        isInitialized: true,
      }));
  },
});
export const { setUser } = authSlice.actions;
export const authReducer = authSlice.reducer;
