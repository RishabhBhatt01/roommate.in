import mongoose from 'mongoose';
import Listing, { ROOM_TYPES, FURNISHING } from '../models/Listing.js';
import { cleanString } from '../utils/validate.js';
import { HttpError } from '../middlewares/errorHandler.js';

const DEFAULT_KM = 25;
const MAX_KM = 200;
const DEFAULT_LIMIT = 12;
const MAX_LIMIT = 30;

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const intParam = (v, def, min, max) => {
  if (v === undefined) return def;
  const n = Number(v);
  if (!Number.isInteger(n) || n < min || n > max) {
    throw new HttpError(400, `Value must be a whole number from ${min} to ${max}`);
  }
  return n;
};

// ---- Public: random live rooms, only photo + rent + room type ----
export const publicRooms = async (req, res) => {
  const size = intParam(req.query.limit, DEFAULT_LIMIT, 1, 24);
  const rooms = await Listing.aggregate([
    { $match: { status: 'live' } },
    { $sample: { size } },
    {
      $project: {
        photo: { $arrayElemAt: ['$photos.url', 0] },
        rent: 1,
        roomType: 1,
      },
    },
  ]);
  res.json({ count: rooms.length, rooms });
};

// ---- Logged in: search ----
// GPS:      /rooms/search?lat=..&lng=..&range=25
// Area:     /rooms/search?city=Indiranagar   (city, district or landmark)
// Pincode:  /rooms/search?pincode=560038
// Filters:  roomType, minRent, maxRent, gender (male|female), furnishing
// Paging:   page, limit
export const searchRooms = async (req, res) => {
  const q = req.query;
  const page = intParam(q.page, 1, 1, 1000);
  const limit = intParam(q.limit, DEFAULT_LIMIT, 1, MAX_LIMIT);

  const match = { status: 'live' };

  if (q.roomType !== undefined) {
    if (!ROOM_TYPES.includes(q.roomType)) throw new HttpError(400, 'Invalid room type');
    match.roomType = q.roomType;
  }
  if (q.furnishing !== undefined) {
    if (!FURNISHING.includes(q.furnishing)) throw new HttpError(400, 'Invalid furnishing');
    match.furnishing = q.furnishing;
  }
  if (q.gender !== undefined) {
    if (!['male', 'female'].includes(q.gender)) throw new HttpError(400, 'Invalid gender');
    match.genderPreference = { $in: [q.gender, 'any'] };
  }
  if (q.minRent !== undefined || q.maxRent !== undefined) {
    match.rent = {};
    if (q.minRent !== undefined) match.rent.$gte = intParam(q.minRent, 0, 0, 10000000);
    if (q.maxRent !== undefined) match.rent.$lte = intParam(q.maxRent, 0, 0, 10000000);
  }

  const card = {
    photo: { $arrayElemAt: ['$photos.url', 0] },
    rent: 1,
    deposit: 1,
    roomType: 1,
    furnishing: 1,
    city: 1,
    landmark: 1,
    availableFrom: 1,
  };

  // 1) GPS search, nearest first.
  if (q.lat !== undefined || q.lng !== undefined) {
    const lat = Number(q.lat);
    const lng = Number(q.lng);
    if (
      !(lat >= -90 && lat <= 90) || !(lng >= -180 && lng <= 180) ||
      q.lat === '' || q.lng === ''
    ) {
      throw new HttpError(400, 'Invalid GPS position');
    }
    const rangeKm = Math.min(Number(q.range ?? DEFAULT_KM), MAX_KM);
    if (!Number.isFinite(rangeKm) || rangeKm <= 0) {
      throw new HttpError(400, 'range must be a positive number of km');
    }
    const [out] = await Listing.aggregate([
      {
        $geoNear: {
          near: { type: 'Point', coordinates: [lng, lat] },
          distanceField: 'distance',
          maxDistance: rangeKm * 1000,
          spherical: true,
          query: match,
        },
      },
      {
        $facet: {
          rooms: [
            { $skip: (page - 1) * limit },
            { $limit: limit },
            {
              $project: {
                ...card,
                distanceKm: { $round: [{ $divide: ['$distance', 1000] }, 1] },
              },
            },
          ],
          total: [{ $count: 'n' }],
        },
      },
    ]);
    return res.json({
      page,
      total: out.total[0]?.n || 0,
      count: out.rooms.length,
      rooms: out.rooms,
    });
  }

  // 2) Pincode, 3) typed city or area, 4) newest rooms.
  if (q.pincode !== undefined) {
    if (typeof q.pincode !== 'string' || !/^\d{6}$/.test(q.pincode)) {
      throw new HttpError(400, 'Pin code must be 6 digits');
    }
    match.pinCode = q.pincode;
  } else if (q.city !== undefined) {
    const text = cleanString(q.city, 2, 80);
    if (!text) throw new HttpError(400, 'Type at least 2 letters of the city or area');
    // Every word must match the city, district, landmark or state.
    const words = text.split(/[\s,]+/).filter(Boolean).slice(0, 6);
    match.$and = words.map((w) => {
      const re = new RegExp(escapeRegex(w), 'i');
      return { $or: [{ city: re }, { district: re }, { landmark: re }, { state: re }] };
    });
  }

  const [rooms, total] = await Promise.all([
    Listing.aggregate([
      { $match: match },
      { $sort: { createdAt: -1 } },
      { $skip: (page - 1) * limit },
      { $limit: limit },
      { $project: card },
    ]),
    Listing.countDocuments(match),
  ]);
  res.json({ page, total, count: rooms.length, rooms });
};

// ---- Logged in: full details with the owner's phone number ----
export const getRoom = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'Invalid room id');

  const listing = await Listing.findById(id)
    .populate('ownerId', 'username phone profilePicture')
    .lean();
  if (!listing) throw new HttpError(404, 'Room not found');

  const owner = listing.ownerId;
  const isMine = owner?._id?.toString() === req.user._id.toString();
  if (listing.status !== 'live' && !isMine) throw new HttpError(404, 'Room not found');

  const { ownerId, ...rest } = listing;
  res.json({
    ...rest,
    isMine,
    owner: owner
      ? { name: owner.username, phone: owner.phone || null, picture: owner.profilePicture }
      : null,
  });
};
