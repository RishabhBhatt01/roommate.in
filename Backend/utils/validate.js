// Small input checks. They also reject objects like {"$ne": null}.
export const isString = (v) => typeof v === 'string';

export const cleanString = (v, min = 1, max = 100) => {
  if (!isString(v)) return null;
  const s = v.trim();
  return s.length >= min && s.length <= max ? s : null;
};

// Indian mobile number, 10 digits, starts with 6-9.
export const cleanPhone = (v) => {
  if (!isString(v)) return null;
  const s = v.trim();
  return /^[6-9]\d{9}$/.test(s) ? s : null;
};

export const cleanEmail = (v) => {
  if (!isString(v)) return null;
  const s = v.trim().toLowerCase();
  return s.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) ? s : null;
};

export const maskAadhaar = (v) =>
  isString(v) && v.length >= 4 ? `XXXX XXXX ${v.slice(-4)}` : '';
