import Listing from '../models/Listing.js';
import { cleanString } from '../utils/validate.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Public: place suggestions for the search box, built only from live listings.
// Returns names only, nothing private.
export const suggestPlaces = async (req, res) => {
  const raw = typeof req.query.q === 'string' ? req.query.q : '';
  const text = cleanString(raw, 2, 60);
  if (!text) return res.json({ suggestions: [] });

  const words = text.toLowerCase().split(/[\s,]+/).filter(Boolean).slice(0, 5);
  const and = words.map((w) => {
    const re = new RegExp(escapeRegex(w), 'i');
    return { $or: [{ city: re }, { district: re }, { landmark: re }, { state: re }] };
  });

  const rows = await Listing.find({ status: 'live', $and: and })
    .select('city district landmark state')
    .limit(300)
    .lean();

  const found = new Map();
  const add = (title, city, state, rank) => {
    if (!title) return;
    const hay = `${title} ${city || ''} ${state || ''}`.toLowerCase();
    if (!words.every((w) => hay.includes(w))) return;
    const isCity = title === city;
    const value = isCity ? title : `${title} ${city || ''}`.trim();
    const key = value.toLowerCase();
    const cur = found.get(key);
    if (cur) cur.count += 1;
    else {
      found.set(key, {
        title,
        sub: [isCity ? null : city, state].filter(Boolean).join(', '),
        value,
        count: 1,
        rank,
        starts: title.toLowerCase().startsWith(words[0]) ? 0 : 1,
      });
    }
  };
  for (const r of rows) {
    add(r.city, r.city, r.state, 0);
    add(r.district, r.city, r.state, 1);
    add(r.landmark, r.city, r.state, 2);
  }

  const suggestions = [...found.values()]
    .sort((a, b) => a.starts - b.starts || a.rank - b.rank || b.count - a.count)
    .slice(0, 8)
    .map(({ title, sub, value }) => ({ title, sub, value }));

  res.json({ suggestions });
};