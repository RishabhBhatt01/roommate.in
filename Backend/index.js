import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import morgan from 'morgan';

import {
  PORT,
  MONGO_URI,
  CLIENT_URL,
  IS_PROD,
  validateEnv,
} from './config/envConfig.js';
import { apiLimiter } from './middlewares/rateLimiters.js';
import { notFound, errorHandler } from './middlewares/errorHandler.js';

import otpRouter from './routes/otpRoutes.js';
import emailAuthRoutes from './routes/emailAuthRoutes.js';
import imageRoutes from './routes/imageRoutes.js';
import passwordRoutes from './routes/passwordRoutes.js';
import loginRoutes from './routes/loginRoutes.js';
import userAddressRoutes from './routes/userAddressRoutes.js';
import me from './routes/meRoutes.js';
import googleRoutes from './routes/googleAuthRoutes.js';
import userDetails from './routes/userDetailsRoutes.js';
import roomsRoutes from './routes/roomsRoutes.js';
import listingRoutes from './routes/listingRoutes.js';
import linkRoutes from './routes/linkRoutes.js';

// Stop early if .env is missing something important.
validateEnv();

const app = express();

// Behind a proxy (Render, Nginx...) this makes secure cookies and IP limits work.
if (IS_PROD) app.set('trust proxy', 1);

app.use(helmet());
app.use(morgan(IS_PROD ? 'combined' : 'dev'));
app.use(cors({ origin: CLIENT_URL, credentials: true }));
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());

app.get('/', (req, res) => res.send('Roommate.in is live'));
app.get('/health', (req, res) =>
  res.status(200).json({
    status: 'ok',
    db: mongoose.connection.readyState === 1 ? 'connected' : 'not connected',
  })
);

// APIs
app.use('/api', apiLimiter);
[
  otpRouter,
  emailAuthRoutes,
  imageRoutes,
  passwordRoutes,
  loginRoutes,
  userAddressRoutes,
  me,
  googleRoutes,
  userDetails,
  roomsRoutes,
  listingRoutes,
  linkRoutes,
].forEach((router) => app.use('/api', router));

app.use(notFound);
app.use(errorHandler);

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason);
});

let server;
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('Mongo DataBase Connected');
    server = app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Connection error', err.message);
    process.exit(1);
  });

// Finish open requests before stopping (used by hosting platforms).
const shutdown = () => {
  if (!server) return process.exit(0);
  server.close(async () => {
    await mongoose.connection.close();
    process.exit(0);
  });
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
