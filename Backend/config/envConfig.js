import dotenv from 'dotenv';
dotenv.config();

export const NODE_ENV = process.env.NODE_ENV || 'development';
export const IS_PROD = NODE_ENV === 'production';

export const PORT = process.env.PORT || 5000;
export const MONGO_URI = process.env.MONGO_URI;

// URLs: change these in .env when you deploy.
export const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
export const SERVER_URL = process.env.SERVER_URL || `http://localhost:${PORT}`;

// OTP provider: 2Factor.in
export const TWOFACTOR_API_KEY = process.env.TWOFACTOR_API_KEY;

// JWT
export const JWT_SECRET_KEY = process.env.JWT_SECRET_KEY;

// Google login
export const GOOGLE_WEB_CLIENT_ID = process.env.GOOGLE_WEB_CLIENT_ID;
export const GOOGLE_WEB_CLIENT_SECRET = process.env.GOOGLE_WEB_CLIENT_SECRET;

// Email codes. MAIL_PROVIDER = gmail (free, Gmail app password) or brevo (API key).
export const MAIL_PROVIDER = (process.env.MAIL_PROVIDER || 'gmail').toLowerCase();
export const GMAIL_USER = process.env.GMAIL_USER;
export const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD;
export const BREVO_API_KEY = process.env.BREVO_API_KEY;
export const MAIL_FROM = process.env.MAIL_FROM; // brevo only: your verified sender

export const isMailConfigured = () =>
  MAIL_PROVIDER === 'brevo'
    ? !!(BREVO_API_KEY && MAIL_FROM)
    : !!(GMAIL_USER && GMAIL_APP_PASSWORD);

// Cookie settings. If the frontend and backend are on different sites in
// production, set COOKIE_SAMESITE=none (needs HTTPS).
export const COOKIE_SAMESITE = (
  process.env.COOKIE_SAMESITE || 'lax'
).toLowerCase();

const REQUIRED = [
  'MONGO_URI',
  'JWT_SECRET_KEY',
  'TWOFACTOR_API_KEY',
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
];

// Stops the server at startup if something important is missing.
export const validateEnv = () => {
  const missing = REQUIRED.filter((name) => !process.env[name]);
  if (missing.length) {
    console.error(`Missing environment variables: ${missing.join(', ')}`);
    process.exit(1);
  }
  if (JWT_SECRET_KEY.length < 32) {
    console.warn('JWT_SECRET_KEY is short. Use at least 32 random characters.');
  }
  if (!GOOGLE_WEB_CLIENT_ID || !GOOGLE_WEB_CLIENT_SECRET) {
    console.warn('Google login is disabled: GOOGLE_WEB_CLIENT_ID/SECRET not set.');
  }
  if (!isMailConfigured()) {
    console.warn('Email sign-in is disabled: mail settings are not set in .env.');
  }
  if (!['lax', 'strict', 'none'].includes(COOKIE_SAMESITE)) {
    console.error('COOKIE_SAMESITE must be lax, strict or none.');
    process.exit(1);
  }
  if (COOKIE_SAMESITE === 'none' && !IS_PROD) {
    console.warn('COOKIE_SAMESITE=none needs HTTPS; cookies may not work locally.');
  }
};
