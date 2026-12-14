// Small helpers shared by the room screens.
export const rupees = (v) =>
  Number.isFinite(Number(v)) ? `₹${Number(v).toLocaleString("en-IN")}` : "";

export const ROOM_TYPES = {
  single: "Single room",
  shared: "Shared room",
  pg: "PG bed",
  flat: "Flat",
};
export const FURNISHING = {
  furnished: "Furnished",
  "semi-furnished": "Semi-furnished",
  unfurnished: "Unfurnished",
};
export const GENDER = { any: "Anyone", male: "Men only", female: "Women only" };
export const AMENITIES = {
  wifi: "Wi-Fi",
  ac: "AC",
  attached_bathroom: "Attached bathroom",
  meals: "Meals",
  parking: "Parking",
};

export const dateLabel = (d) =>
  new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

// The backend sends { error, message }. Show its text, or a fallback.
export const errMsg = (err, fallback = "Something went wrong. Please try again.") =>
  err?.response?.data?.error || fallback;
