import mongoose from 'mongoose';

export const ROOM_TYPES = ['single', 'shared', 'pg', 'flat'];
export const FURNISHING = ['furnished', 'semi-furnished', 'unfurnished'];
export const GENDER_PREF = ['any', 'male', 'female'];
export const AMENITIES = ['wifi', 'ac', 'attached_bathroom', 'meals', 'parking'];
export const STATUSES = ['draft', 'live', 'hidden'];
export const MIN_PHOTOS = 3;
export const MAX_PHOTOS = 10;

// Replaces the old Room + Owner models. ownerId points straight at the User.
// draft  = being filled in (not visible to others)
// live   = visible to everyone (needs at least 3 photos)
// hidden = owner switched it off
const listingSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    roomType: { type: String, enum: ROOM_TYPES, required: true },
    rent: { type: Number, required: true, min: 1 }, // per month, rupees
    deposit: { type: Number, required: true, min: 0 },
    furnishing: { type: String, enum: FURNISHING, required: true },
    genderPreference: { type: String, enum: GENDER_PREF, default: 'any' },
    availableFrom: { type: Date, required: true },

    city: { type: String, required: true, trim: true },
    district: { type: String, trim: true, default: '' },
    state: { type: String, required: true, trim: true },
    pinCode: { type: String, required: true },
    landmark: { type: String, trim: true, default: '' },

    amenities: [{ type: String, enum: AMENITIES }],
    description: { type: String, trim: true, default: '' },

    photos: [{ url: String, publicId: String }],

    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }, // [longitude, latitude]
    },

    status: { type: String, enum: STATUSES, default: 'draft', index: true },
  },
  { timestamps: true }
);

listingSchema.index({ location: '2dsphere' });
listingSchema.index({ status: 1, city: 1 });
listingSchema.index({ status: 1, pinCode: 1 });

export default mongoose.model('Listing', listingSchema);
