// Run once after updating:  npm run sync-indexes
// Makes MongoDB match the models (new Listing indexes, sparse googleId, and the
// old geo index on users is removed).
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';
import OtpSession from '../models/OtpSession.js';
import EmailCode from '../models/EmailCode.js';
import Listing from '../models/Listing.js';

dotenv.config();

await mongoose.connect(process.env.MONGO_URI);
for (const model of [User, OtpSession, EmailCode, Listing]) {
  const dropped = await model.syncIndexes();
  console.log(model.modelName, 'dropped:', dropped);
}
await mongoose.disconnect();
