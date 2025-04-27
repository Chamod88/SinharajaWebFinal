import { createSlice } from '@reduxjs/toolkit';
import { api } from './api';

// Get user from localStorage
const initialUser = localStorage.getItem('user')
  ? JSON.parse(localStorage.getItem('user'))
  : null;

// Get token from localStorage
const initialToken = localStorage.getItem('token') || null;

// Create API endpoints for authentication
export const authApi = api.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({
        url: 'api/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    logout: builder.query({
      query: () => 'api/auth/logout',
    }),
    getMe: builder.query({
      query: () => 'api/auth/me',
      providesTags: ['User'],
    }),
    updateProfile: builder.mutation({
      query: (profileData) => ({
        url: 'api/auth/updateprofile',
        method: 'PUT',
        body: profileData,
      }),
      invalidatesTags: ['User'],
    }),
    updatePassword: builder.mutation({
      query: (passwordData) => ({
        url: 'api/auth/updatepassword',
        method: 'PUT',
        body: passwordData,
      }),
    }),
    forgotPassword: builder.mutation({
      query: (email) => ({
        url: 'api/auth/forgotpassword',
        method: 'POST',
        body: email,
      }),
    }),
    resetPassword: builder.mutation({
      query: ({ token, password, confirmPassword }) => ({
        url: `api/auth/resetpassword/${token}`,
        method: 'PUT',
        body: { password, confirmPassword },
      }),
    }),
    validateResetToken: builder.query({
      query: (token) => `api/auth/validateresettoken/${token}`,
    }),
  }),
});

// Export the auto-generated hooks
export const {
  useLoginMutation,
  useLazyLogoutQuery,
  useGetMeQuery,
  useUpdateProfileMutation,
  useUpdatePasswordMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useLazyValidateResetTokenQuery,
} = authApi;

// Create the auth slice for managing state
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: initialUser,
    token: initialToken,
    isAuthenticated: !!initialToken,
    loading: false,
    error: null,
  },
  reducers: {
    // Clear any auth errors
    clearAuthError: (state) => {
      state.error = null;
    },
    // Log out the user manually (without API call)
    logoutAction: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      localStorage.removeItem('user');
      localStorage.removeItem('token');
    },
  },
  extraReducers: (builder) => {
    builder
      // Login mutation handlers
      .addMatcher(
        authApi.endpoints.login.matchPending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )
      .addMatcher(
        authApi.endpoints.login.matchFulfilled,
        (state, { payload }) => {
          state.loading = false;
          state.user = payload.user;
          state.token = payload.token;
          state.isAuthenticated = true;
          
          // Store user and token in localStorage
          localStorage.setItem('user', JSON.stringify(payload.user));
          localStorage.setItem('token', payload.token);
        }
      )
      .addMatcher(
        authApi.endpoints.login.matchRejected,
        (state, { payload }) => {
          state.loading = false;
          state.error = payload?.data?.message || 'Authentication failed';
        }
      )
      
      // Logout query handlers
      .addMatcher(
        authApi.endpoints.logout.matchFulfilled,
        (state) => {
          state.user = null;
          state.token = null;
          state.isAuthenticated = false;
          
          // Remove user and token from localStorage
          localStorage.removeItem('user');
          localStorage.removeItem('token');
        }
      )
      
      // Get current user handlers
      .addMatcher(
        authApi.endpoints.getMe.matchPending,
        (state) => {
          state.loading = true;
        }
      )
      .addMatcher(
        authApi.endpoints.getMe.matchFulfilled,
        (state, { payload }) => {
          state.loading = false;
          state.user = payload.data;
          // Update the stored user in localStorage
          localStorage.setItem('user', JSON.stringify(payload.data));
        }
      )
      .addMatcher(
        authApi.endpoints.getMe.matchRejected,
        (state, { payload }) => {
          state.loading = false;
          // If unauthorized, clear user data
          if (payload?.status === 401) {
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;
            localStorage.removeItem('user');
            localStorage.removeItem('token');
          }
        }
      )
      
      // Update profile handlers
      .addMatcher(
        authApi.endpoints.updateProfile.matchFulfilled,
        (state, { payload }) => {
          state.user = payload.data;
          // Update the stored user in localStorage
          localStorage.setItem('user', JSON.stringify(payload.data));
        }
      )
      
      // Reset password handlers (store token on successful reset)
      .addMatcher(
        authApi.endpoints.resetPassword.matchFulfilled,
        (state, { payload }) => {
          state.user = payload.user;
          state.token = payload.token;
          state.isAuthenticated = true;
          
          // Store user and token in localStorage
          localStorage.setItem('user', JSON.stringify(payload.user));
          localStorage.setItem('token', payload.token);
        }
      );
  },
});

// Export actions and reducer
export const { clearAuthError, logoutAction } = authSlice.actions;
export default authSlice.reducer;