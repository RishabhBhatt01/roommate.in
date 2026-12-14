import User from '../models/User.js';
import axios from 'axios';

const userAddressController = async (req, res) => {
  try {
    const userId = req.user._id;
    if (!userId) {
      return res.status(404).json({ error: 'User not found' });
    }
    if (req.user.isProfileComplete) {
      return res.status(400).json({
        error: 'User address already submitted',
      });
    }

    // Here we have to validate whether frontend is sending manual address or gps address..

    const { mode } = req.body;

    if (mode == 'gps') {
      const { latitude, longitude } = req.body;

      if (
        typeof latitude !== 'number' ||
        typeof longitude !== 'number' ||
        !(latitude >= -90 && latitude <= 90) ||
        !(longitude >= -180 && longitude <= 180)
      ) {
        return res
          .status(400)
          .json({ error: 'Invalid GPS coordinates', message: 'Invalid GPS coordinates' });
      }

      // this line is equal to
      //const latitude = req.body.latitude;
      //const longitude = req.body.longitude;

      const updatedUser = await User.findByIdAndUpdate(
        userId,
        {
          addressCoordinates: {
            type: 'Point',
            coordinates: [longitude, latitude],
          },
          isProfileComplete: true,
          hasLocation: true,
        },
        { new: true }
      );

      return res.json({
        message: 'Address updated successfully (GPS)',
        user: updatedUser.addressCoordinates,
      });
    } else if (mode == 'manual') {
      const { city, district, state } = req.body;
      if (!city || !district || !state) {
        return res.status(400).json({ error: 'Incomplete address' });
      }

      const fullAddress = `${city}, ${district}, ${state}, India`;
      // Call nominatim api
      const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
        fullAddress
      )}&format=json`;
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'roommate.in',
        },
        timeout: 10000,
      });

      // 2. Check: address resolve hua ya nahi
      if (response.data.length === 0) {
        return res.status(400).json({ error: 'Address not found' });
      }

      // 3. Latitude & Longitude
      const lat = Number(response.data[0].lat);
      const lng = Number(response.data[0].lon);

      // Update user with address + coordinates
      const updatedUser = await User.findByIdAndUpdate(
        userId,
        {
          userAddress: fullAddress,
          addressCoordinates: { type: 'Point', coordinates: [lng, lat] },
          isProfileComplete: true,
          hasLocation: true,
        },
        { new: true }
      );
      return res.json({
        message: 'Address updated successfully',
        user: updatedUser.addressCoordinates,
      });
    } else {
      return res.status(400).json({ error: 'Invalid address mode' });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({ error: 'Failed to save user address' });
  }
};
export default userAddressController;