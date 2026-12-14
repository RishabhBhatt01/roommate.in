import { IS_PROD, COOKIE_SAMESITE } from '../config/envConfig.js';

const base = {
  httpOnly: true,
  secure: IS_PROD || COOKIE_SAMESITE === 'none',
  sameSite: COOKIE_SAMESITE,
};

export const setAuthCookie = (res, token) =>
  res.cookie('token', token, { ...base, maxAge: 7 * 24 * 60 * 60 * 1000 });

export const clearAuthCookie = (res) => res.clearCookie('token', base);
