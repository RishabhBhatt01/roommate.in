import crypto from 'crypto';
import { OAuth2Client } from 'google-auth-library';
import {
  GOOGLE_WEB_CLIENT_ID,
  GOOGLE_WEB_CLIENT_SECRET,
  SERVER_URL,
  IS_PROD,
} from '../config/envConfig.js';
import { HttpError } from '../middlewares/errorHandler.js';

export const GOOGLE_REDIRECT_URI = `${SERVER_URL}/api/auth/google/callback`;

// A new client for every request, so users never share OAuth credentials.
export const makeGoogleClient = () =>
  new OAuth2Client(
    GOOGLE_WEB_CLIENT_ID,
    GOOGLE_WEB_CLIENT_SECRET,
    GOOGLE_REDIRECT_URI
  );

const cookieOpts = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: 'lax',
  maxAge: 10 * 60 * 1000,
};

// Sends the browser to Google. With { link: true } the callback links the
// Google account to the logged-in user instead of logging in.
export const beginGoogle = (res, { link = false } = {}) => {
  if (!GOOGLE_WEB_CLIENT_ID || !GOOGLE_WEB_CLIENT_SECRET) {
    throw new HttpError(503, 'Google login is not available right now');
  }

  // "state" stops another site from starting a login for this browser (CSRF).
  const state = crypto.randomBytes(16).toString('hex');
  res.cookie('oauth_state', state, cookieOpts);
  if (link) res.cookie('oauth_link', '1', cookieOpts);
  else res.clearCookie('oauth_link');

  const authUrl = makeGoogleClient().generateAuthUrl({
    scope: ['openid', 'email', 'profile'],
    state,
  });
  return res.redirect(authUrl);
};

const googleAuth = (req, res) => beginGoogle(res);

export default googleAuth;
