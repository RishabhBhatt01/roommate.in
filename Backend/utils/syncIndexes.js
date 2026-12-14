// Run once after updating:  npm run sync-indexes
// Makes MongoDB match the models. Needed because User.email changed from
// "unique" to "unique + sparse", and MongoDB does not change old indexes itself.
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';
import OtpSession from '../models/OtpSession.js';
import EmailCode from '../models/EmailCode.js';
import Room from '../models/Room.js';
import Owner from '../models/Owner.js';

dotenv.config();

await mongoose.connect(process.env.MONGO_URI);
for (const model of [User, OtpSession, EmailCode, Room, Owner]) {
  const dropped = await model.syncIndexes();
  console.log(model.modelName, 'dropped:', dropped);
}
await mongoose.disconnect();
