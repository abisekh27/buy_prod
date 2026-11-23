import { apiRequest, tokenStorage } from './api';

export const authService = {
  /**
   * Log in using email and password
   */
  async login(email, password) {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    const { user, accessToken, refreshToken } = response.data;

    tokenStorage.setAccessToken(accessToken);
    tokenStorage.setRefreshToken(refreshToken);
    tokenStorage.setUser(user);

    return { user, accessToken, refreshToken };
  },

  /**
   * Refresh token
   */
  async refresh(refreshToken) {
    const response = await apiRequest('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });

    const { accessToken, refreshToken: newRefreshToken, user } = response.data;
    tokenStorage.setAccessToken(accessToken);
    if (newRefreshToken) tokenStorage.setRefreshToken(newRefreshToken);
    if (user) tokenStorage.setUser(user);

    return response.data;
  },

  /**
   * Fetch current user profile
   */
  async getMe() {
    const response = await apiRequest('/auth/me');
    return response.data;
  },

  /**
   * Clear local storage tokens on sign out
   */
  logout() {
    tokenStorage.clear();
  },
};
