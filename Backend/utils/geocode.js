import axios from 'axios';
import { HttpError } from '../middlewares/errorHandler.js';

// Turns an Indian address into [longitude, latitude] using OpenStreetMap
// Nominatim (free, about 1 request per second allowed). Answers are cached in
// memory so the same address is not asked twice.
const cache = new Map();
const MAX_CACHE = 2000;

const lookup = async (q) => {
  if (cache.has(q)) return cache.get(q);
  const { data } = await axios.get('https://nominatim.openstreetmap.org/search', {
    params: { q, format: 'json', limit: 1, countrycodes: 'in' },
    headers: { 'User-Agent': 'roommate.in' },
    timeout: 10000,
  });
  const hit = data?.[0] ? [Number(data[0].lon), Number(data[0].lat)] : null;
  if (hit) {
    if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value);
    cache.set(q, hit);
  }
  return hit;
};

export const geocodeIndia = async ({ city, district, state, pinCode }) => {
  const full = [city, district, state, pinCode, 'India'].filter(Boolean).join(', ');
  try {
    // Full address first; if OSM does not know it, fall back to city + state.
    const hit =
      (await lookup(full)) ||
      (await lookup([city, state, 'India'].filter(Boolean).join(', ')));
    if (!hit) {
      throw new HttpError(400, 'Address not found. Check the city, state and pin code');
    }
    return hit;
  } catch (err) {
    if (err instanceof HttpError) throw err;
    console.error('Geocoding failed:', err.message);
    throw new HttpError(502, 'Could not look up the address right now. Try again.');
  }
};
