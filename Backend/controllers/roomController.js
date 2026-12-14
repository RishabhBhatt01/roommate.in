import axios from "axios";
import Owner from "../models/Owner.js";
import Room from "../models/Room.js";
import { cleanString } from "../utils/validate.js";
import { HttpError } from "../middlewares/errorHandler.js";

// Info : it take room's address from Roominfo.jsx, roomRoutes.js -> roomController.js

const roomController = async (req, res) => {
  try {

    // Extract details from request body
    const {
      city,
      pinCode,
      landMark,
      district,
      state,
      roomSize,
      roomPrice,
    } = req.body || {};

    // Basic input checks (rent as a real Number comes in Phase 2).
    const cityOk = cleanString(city, 2, 80);
    const districtOk = cleanString(district, 2, 80);
    const stateOk = cleanString(state, 2, 80);
    if (!cityOk || !districtOk || !stateOk) {
      throw new HttpError(400, "City, district and state are required");
    }
    if (typeof pinCode !== "string" || !/^\d{6}$/.test(pinCode.trim())) {
      throw new HttpError(400, "Pin code must be 6 digits");
    }
    if (!(Number(roomPrice) > 0) || !(Number(roomSize) > 0)) {
      throw new HttpError(400, "Room size and price must be positive numbers");
    }


    // Find owner based on logged-in user
    const owner = await Owner.findOne({ userId: req.user._id });
    if (!owner) {
      return res.status(404).json({ error: "Owner not found" });
    }

    const ownerId = owner._id;
    const ownerName = owner.ownerName;

    // Build full address string (formatted with commas)
    // const fullAddress = `${houseNumber}, ${landMark}, ${city}, ${district}, ${state}, ${pinCode}`;
    const fullAddress = `${city}, ${district}, ${state}, ${pinCode}, India`;
    
    // Call nominatim api
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(fullAddress)}&format=json`;


    const response = await axios.get(url,{
  headers: {
    "User-Agent": "roommate.in"
  }
}
);

  // 2. Check: address resolve hua ya nahi
  if (response.data.length === 0) {
    // API chali, par address nahi mila
    throw new HttpError(400, "Address not found. Check the city, district, state and pin code");
  }

  // 3. Latitude & Longitude 
  const lat = Number(response.data[0].lat);
  const lng = Number(response.data[0].lon);

     // Create new Room with coordinates included
    const newRoom = new Room({
      ownerId,
      ownerName,
      roomAddress: fullAddress,
      landMark,
      roomSize,
      roomPrice,
      addressCoordinates: {
        type: "Point",
        coordinates: [lng, lat], // GeoJSON format: [longitude, latitude]
      },
    });

    // Save to DB
    const savedRoom = await newRoom.save();

    // Success response
    return res.status(201).json({
      message: "Room saved successfully ✅",
      roomId: savedRoom._id,
    });
  } catch (error) {
    if (error instanceof HttpError) throw error;
    console.error("Error in roomController:", error.message);
    throw new HttpError(500, "Could not save the room. Please try again.");
  }
};

export default roomController;