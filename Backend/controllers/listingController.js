import mongoose from 'mongoose';
import User from '../models/User.js';
import Listing, {
  ROOM_TYPES,
  FURNISHING,
  GENDER_PREF,
  AMENITIES,
  MIN_PHOTOS,
  MAX_PHOTOS,
} from '../models/Listing.js';
import cloudinary from '../config/cloudinary.js';
import { cleanString } from '../utils/validate.js';
import { geocodeIndia } from '../utils/geocode.js';
import { HttpError } from '../middlewares/errorHandler.js';

const MAX_LISTINGS_PER_OWNER = 50;
const ADDRESS_FIELDS = ['city', 'district', 'state', 'pinCode'];

const isId = (id) => mongoose.isValidObjectId(id);

const destroyPhoto = async (publicId) => {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.error('Could not delete image from Cloudinary:', err.message);
  }
};

// Checks the fields that were sent. With "full" every required field must be
// present (create); without it only the fields that were sent are checked (edit).
const readFields = (body, full) => {
  const b = body || {};
  const out = {};
  const has = (k) => b[k] !== undefined;
  const need = (k, msg) => {
    if (full && !has(k)) throw new HttpError(400, msg);
    return has(k);
  };

  if (need('roomType', 'Choose a room type')) {
    if (!ROOM_TYPES.includes(b.roomType)) throw new HttpError(400, 'Invalid room type');
    out.roomType = b.roomType;
  }
  if (need('rent', 'Enter the monthly rent')) {
    const rent = Number(b.rent);
    if (!Number.isInteger(rent) || rent < 1 || rent > 10000000) {
      throw new HttpError(400, 'Rent must be a whole number of rupees');
    }
    out.rent = rent;
  }
  if (need('deposit', 'Enter the deposit (0 if none)')) {
    const deposit = Number(b.deposit);
    if (!Number.isInteger(deposit) || deposit < 0 || deposit > 100000000) {
      throw new HttpError(400, 'Deposit must be a whole number of rupees (0 if none)');
    }
    out.deposit = deposit;
  }
  if (need('furnishing', 'Choose furnishing')) {
    if (!FURNISHING.includes(b.furnishing)) throw new HttpError(400, 'Invalid furnishing');
    out.furnishing = b.furnishing;
  }
  if (has('genderPreference')) {
    if (!GENDER_PREF.includes(b.genderPreference)) {
      throw new HttpError(400, 'Invalid gender preference');
    }
    out.genderPreference = b.genderPreference;
  }
  if (need('availableFrom', 'Enter the available-from date')) {
    const d = new Date(b.availableFrom);
    const now = Date.now();
    if (
      typeof b.availableFrom !== 'string' ||
      Number.isNaN(d.getTime()) ||
      d.getTime() < now - 2 * 86400000 ||
      d.getTime() > now + 366 * 86400000
    ) {
      throw new HttpError(400, 'Available-from must be a date within the next year');
    }
    out.availableFrom = d;
  }
  if (need('city', 'City is required')) {
    out.city = cleanString(b.city, 2, 80);
    if (!out.city) throw new HttpError(400, 'City must be 2 to 80 characters');
  }
  if (need('state', 'State is required')) {
    out.state = cleanString(b.state, 2, 80);
    if (!out.state) throw new HttpError(400, 'State must be 2 to 80 characters');
  }
  if (need('pinCode', 'Pin code is required')) {
    if (typeof b.pinCode !== 'string' || !/^\d{6}$/.test(b.pinCode.trim())) {
      throw new HttpError(400, 'Pin code must be 6 digits');
    }
    out.pinCode = b.pinCode.trim();
  }
  if (has('district')) {
    out.district = b.district === '' ? '' : cleanString(b.district, 2, 80);
    if (out.district === null) throw new HttpError(400, 'District must be 2 to 80 characters');
  }
  if (has('landmark')) {
    out.landmark = b.landmark === '' ? '' : cleanString(b.landmark, 2, 120);
    if (out.landmark === null) throw new HttpError(400, 'Landmark must be 2 to 120 characters');
  }
  if (has('description')) {
    out.description = b.description === '' ? '' : cleanString(b.description, 2, 1000);
    if (out.description === null) throw new HttpError(400, 'Description is too long (max 1000)');
  }
  if (has('amenities')) {
    if (
      !Array.isArray(b.amenities) ||
      b.amenities.some((a) => !AMENITIES.includes(a))
    ) {
      throw new HttpError(400, `Amenities can be: ${AMENITIES.join(', ')}`);
    }
    out.amenities = [...new Set(b.amenities)];
  }
  return out;
};

// Loads a listing and makes sure the logged-in user owns it.
const getMine = async (req) => {
  const { id } = req.params;
  if (!isId(id)) throw new HttpError(400, 'Invalid listing id');
  const listing = await Listing.findById(id);
  if (!listing || listing.ownerId.toString() !== req.user._id.toString()) {
    throw new HttpError(404, 'Listing not found');
  }
  return listing;
};

export const becomeOwner = async (req, res) => {
  if (!req.user.phone) {
    throw new HttpError(
      400,
      'Add a phone number to your account first, so tenants can call you'
    );
  }
  const username = req.user.username || cleanString(req.body?.username, 2, 50);
  if (!username) throw new HttpError(400, 'Enter your name (2 to 50 characters)');

  await User.findByIdAndUpdate(req.user._id, { isOwner: true, username });
  res.json({ message: 'You can now list rooms', isOwner: true });
};

export const createListing = async (req, res) => {
  const count = await Listing.countDocuments({ ownerId: req.user._id });
  if (count >= MAX_LISTINGS_PER_OWNER) {
    throw new HttpError(400, 'You have reached the limit of listings');
  }
  const fields = readFields(req.body, true);
  const coords = await geocodeIndia(fields);

  const listing = await Listing.create({
    ...fields,
    ownerId: req.user._id,
    location: { type: 'Point', coordinates: coords },
    status: 'draft',
  });
  res.status(201).json({
    message: 'Listing saved. Add at least 3 photos, then publish it.',
    listingId: listing._id,
  });
};

export const updateListing = async (req, res) => {
  const listing = await getMine(req);
  const fields = readFields(req.body, false);
  if (Object.keys(fields).length === 0) throw new HttpError(400, 'Nothing to update');

  // New address -> new map position.
  if (ADDRESS_FIELDS.some((k) => fields[k] !== undefined && fields[k] !== listing[k])) {
    const merged = {};
    for (const k of ADDRESS_FIELDS) merged[k] = fields[k] ?? listing[k];
    listing.location = { type: 'Point', coordinates: await geocodeIndia(merged) };
  }
  listing.set(fields);
  await listing.save();
  res.json({ message: 'Listing updated' });
};

export const deleteListing = async (req, res) => {
  const listing = await getMine(req);
  await Promise.all(listing.photos.map((p) => destroyPhoto(p.publicId)));
  await listing.deleteOne();
  res.json({ message: 'Listing deleted' });
};

export const publishListing = async (req, res) => {
  const listing = await getMine(req);
  if (!req.user.phone) {
    throw new HttpError(400, 'Add a phone number to your account before publishing');
  }
  if (listing.photos.length < MIN_PHOTOS) {
    throw new HttpError(400, `Add at least ${MIN_PHOTOS} photos before publishing`);
  }
  listing.status = 'live';
  await listing.save();
  res.json({ message: 'Your room is now live', status: 'live' });
};

export const hideListing = async (req, res) => {
  const listing = await getMine(req);
  listing.status = 'hidden';
  await listing.save();
  res.json({ message: 'Your room is hidden', status: 'hidden' });
};

export const myListings = async (req, res) => {
  const listings = await Listing.find({ ownerId: req.user._id })
    .sort({ createdAt: -1 })
    .lean();
  res.json({ count: listings.length, listings });
};

// ---- photos (multer has already uploaded the file to Cloudinary) ----

export const addPhoto = async (req, res) => {
  const uploaded = req.file;
  if (!uploaded) throw new HttpError(400, 'No image uploaded');
  try {
    const listing = await getMine(req);
    if (listing.photos.length >= MAX_PHOTOS) {
      throw new HttpError(400, `A listing can have at most ${MAX_PHOTOS} photos`);
    }
    listing.photos.push({ url: uploaded.path, publicId: uploaded.filename });
    await listing.save();
    res.status(201).json({ message: 'Photo added', photos: listing.photos });
  } catch (err) {
    await destroyPhoto(uploaded.filename); // do not leave an orphan image behind
    throw err;
  }
};

export const removePhoto = async (req, res) => {
  const listing = await getMine(req);
  const photo = listing.photos.id(req.params.photoId);
  if (!photo) throw new HttpError(404, 'Photo not found');
  if (listing.status === 'live' && listing.photos.length <= MIN_PHOTOS) {
    throw new HttpError(
      400,
      `A live room needs at least ${MIN_PHOTOS} photos. Hide it first, or add another photo.`
    );
  }
  const publicId = photo.publicId;
  photo.deleteOne();
  await listing.save();
  await destroyPhoto(publicId);
  res.json({ message: 'Photo removed', photos: listing.photos });
};
