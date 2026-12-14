import jwt from 'jsonwebtoken';
import { JWT_SECRET_KEY } from '../config/envConfig.js';

// The token only carries the user id. Everything else (isOwner, ...) is read
// from the database on each request, so it can never be out of date.
const cookieToken = (user) =>
  jwt.sign({ _id: user._id }, JWT_SECRET_KEY, {
    expiresIn: '7d',
    issuer: 'roommate.in',
  });

export default cookieToken;
