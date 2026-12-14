// Run ONCE after copying the Phase 2 files:  npm run migrate-phase2
// Safe to run again. It only changes the users collection:
//   role "owner"            -> isOwner: true
//   isProfileComplete: true -> hasLocation: true
//   removes the old fields role, isOwnerDetailsComplete, isCreatedRoom
//   removes the useless [0,0] coordinates of users with no saved location
// It does NOT touch the old "owners" and "rooms" collections (they stay in
// your database, unused). Delete them yourself in Atlas when you are sure.
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

await mongoose.connect(process.env.MONGO_URI);
const users = mongoose.connection.collection('users');

const a = await users.updateMany({ role: 'owner' }, { $set: { isOwner: true } });
const b = await users.updateMany({ isProfileComplete: true }, { $set: { hasLocation: true } });
const c = await users.updateMany(
  { isProfileComplete: { $ne: true } },
  { $unset: { addressCoordinates: '' } }
);
const d = await users.updateMany(
  {},
  { $unset: { role: '', isOwnerDetailsComplete: '', isCreatedRoom: '' } }
);
console.log('owners flagged:', a.modifiedCount);
console.log('users with location:', b.modifiedCount);
console.log('empty coordinates removed:', c.modifiedCount);
console.log('old fields removed from:', d.modifiedCount);
await mongoose.disconnect();
