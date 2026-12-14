import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import {
  GOOGLE_WEB_CLIENT_ID,
  CLIENT_URL,
  JWT_SECRET_KEY,
} from '../config/envConfig.js';
import cookieToken from '../utils/token.js';
import { setAuthCookie } from '../utils/cookie.js';
import { makeGoogleClient } from './googleAuthController.js';

const failRedirect = (res) =>
  res.redirect(`${CLIENT_URL}/login?error=google_failed`);
const linkRedirect = (res, query) =>
  res.redirect(`${CLIENT_URL}/profile?${query}`);

// Finds the logged-in user from the cookie (used only when linking).
const currentUser = async (req) => {
  try {
    const decoded = jwt.verify(req.cookies?.token, JWT_SECRET_KEY, {
      issuer: 'roommate.in',
    });
    return await User.findById(decoded._id);
  } catch {
    return null;
  }
};

const googleAuthCallback = async (req, res) => {
  const linking = req.cookies?.oauth_link === '1';
  try {
    const { code, state } = req.query;
    const savedState = req.cookies?.oauth_state;
    res.clearCookie('oauth_state');
    res.clearCookie('oauth_link');

    if (typeof code !== 'string' || !state || state !== savedState) {
      return linking ? linkRedirect(res, 'error=google_failed') : failRedirect(res);
    }

    const client = makeGoogleClient();
    const { tokens } = await client.getToken(code);

    const ticket = await client.verifyIdToken({
      idToken: tokens.id_token,
      audience: GOOGLE_WEB_CLIENT_ID,
    });
    const payload = ticket.getPayload();

    if (!payload || payload.email_verified !== true) {
      return linking ? linkRedirect(res, 'error=google_failed') : failRedirect(res);
    }

    const email = payload.email.toLowerCase();
    const googleId = payload.sub;

    // ---- Linking Google to the account that is logged in right now ----
    if (linking) {
      const me = await currentUser(req);
      if (!me) return failRedirect(res);

      // No merging in version 1: if this Google account (or its email) already
      // belongs to someone else, refuse.
      const other = await User.findOne({
        _id: { $ne: me._id },
        $or: [{ googleId }, { email }],
      });
      if (other) return linkRedirect(res, 'error=google_in_use');

      me.googleId = googleId;
      if (!me.email) me.email = email;
      if (!me.username && payload.name) me.username = payload.name;
      if (!me.profilePicture && payload.picture) me.profilePicture = payload.picture;
      me.authProvider = me.authProvider === 'google' ? 'google' : 'both';
      await me.save();
      return linkRedirect(res, 'linked=google');
    }

    // ---- Normal Google login ----
    // Returning Google users are found by googleId first, then by email.
    let user =
      (await User.findOne({ googleId })) || (await User.findOne({ email }));

    if (user) {
      if (!user.googleId) user.googleId = googleId;
      if (['phone', 'email'].includes(user.authProvider)) user.authProvider = 'both';
      await user.save();
    } else {
      user = await User.create({
        email,
        googleId,
        username: payload.name,
        profilePicture: payload.picture,
        authProvider: 'google',
      });
    }

    setAuthCookie(res, cookieToken(user));
    return res.redirect(`${CLIENT_URL}/oauth-success`);
  } catch (err) {
    console.error('Google auth failed:', err.message);
    return linking ? linkRedirect(res, 'error=google_failed') : failRedirect(res);
  }
};

export default googleAuthCallback;
