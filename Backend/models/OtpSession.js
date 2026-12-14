import mongoose from 'mongoose';

// Remembers which phone a 2Factor sessionId was sent to, so verify-otp never
// has to trust a phone number from the browser. Documents delete themselves
// after 1 hour (the OTP itself is treated as expired after 10 minutes).
// purpose "link" = a logged-in user adding a phone to their account.
const otpSessionSchema = new mongoose.Schema({
  phone: { type: String, required: true, index: true },
  sessionId: { type: String, required: true, unique: true },
  purpose: { type: String, enum: ['signup', 'reset', 'link'], default: 'signup' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // only for "link"
  attempts: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now, expires: 3600 },
});

export default mongoose.model('OtpSession', otpSessionSchema);
