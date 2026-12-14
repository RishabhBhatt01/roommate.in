import mongoose from 'mongoose';

// A 6-digit code sent by email. Only a hash of the code is stored.
// Documents delete themselves after 1 hour (codes expire after 10 minutes).
const emailCodeSchema = new mongoose.Schema({
  email: { type: String, required: true, index: true },
  purpose: { type: String, enum: ['signup', 'reset'], required: true },
  codeHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now, expires: 3600 },
});

export default mongoose.model('EmailCode', emailCodeSchema);
