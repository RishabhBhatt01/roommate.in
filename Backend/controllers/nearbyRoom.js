import Room from "../models/Room.js";
import { HttpError } from "../middlewares/errorHandler.js";

const DEFAULT_KM = 25;
const MAX_KM = 200;
const MAX_RESULTS = 50;

const nearbyRoom = async (req, res) => {
  const user = req.user;

  // isProfileComplete is only set when an address is saved. The coordinates
  // default to [0,0], so they cannot be used to tell "no location yet".
  const coords = user.addressCoordinates?.coordinates;
  if (!user.isProfileComplete || !Array.isArray(coords) || coords.length !== 2) {
    throw new HttpError(400, "User does not have coordinates");
  }

  const requested = req.query.range ? Number(req.query.range) : DEFAULT_KM;
  if (!Number.isFinite(requested) || requested <= 0) {
    throw new HttpError(400, "range must be a positive number of km");
  }
  const rangeKm = Math.min(requested, MAX_KM);

  const [lng, lat] = coords;

  const rooms = await Room.find({
    addressCoordinates: {
      $near: {
        $geometry: { type: "Point", coordinates: [lng, lat] },
        $maxDistance: rangeKm * 1000,
      },
    },
  })
    .limit(MAX_RESULTS)
    .select("ownerName roomPrice roomAddress roomSize addressCoordinates");

  res.status(200).json({
    success: true,
    count: rooms.length,
    userCoordinates: { lat, lng },
    rooms,
  });
};

export default nearbyRoom;
