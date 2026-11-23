const jwt = require('jsonwebtoken');
const userRepository = require('../repositories/user.repository');

const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'productx_super_secret_access_token_key_2026';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'productx_super_secret_refresh_token_key_2026';
const JWT_ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

/**
 * Generate Access and Refresh tokens
 */
const generateTokens = (user) => {
  const payload = {
    userId: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
  };

  const accessToken = jwt.sign(payload, JWT_ACCESS_SECRET, {
    expiresIn: JWT_ACCESS_EXPIRES_IN,
  });

  const refreshToken = jwt.sign({ userId: user.id }, JWT_REFRESH_SECRET, {
    expiresIn: JWT_REFRESH_EXPIRES_IN,
  });

  return { accessToken, refreshToken };
};

/**
 * Login user by checking email and password
 */
const login = async ({ email, password }) => {
  if (!email || !password) {
    const error = new Error('Email and password are required');
    error.statusCode = 400;
    throw error;
  }

  const user = await userRepository.getUserByEmail(email.trim());

  if (!user) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  // Simple password check as requested ("just check password and email")
  const isMatch = user.password === password;

  if (!isMatch) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  const { accessToken, refreshToken } = generateTokens(user);

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    accessToken,
    refreshToken,
  };
};

/**
 * Refresh access token using refresh token
 */
const refreshAccessToken = async (token) => {
  if (!token) {
    const error = new Error('Refresh token is required');
    error.statusCode = 400;
    throw error;
  }

  try {
    const decoded = jwt.verify(token, JWT_REFRESH_SECRET);
    const user = await userRepository.getUserById(decoded.userId);

    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user);

    return {
      accessToken,
      refreshToken: newRefreshToken,
      user,
    };
  } catch (err) {
    const error = new Error(
      err.name === 'TokenExpiredError' ? 'Refresh token expired' : 'Invalid refresh token'
    );
    error.statusCode = 401;
    throw error;
  }
};

module.exports = {
  login,
  refreshAccessToken,
};
