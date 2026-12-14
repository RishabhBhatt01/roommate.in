import axios from 'axios';
import { TWOFACTOR_API_KEY } from '../config/envConfig.js';
import { HttpError } from '../middlewares/errorHandler.js';

// Sends an SMS code through 2Factor and returns its sessionId.
export const sendSms = async (phone) => {
  try {
    const url = `https://2factor.in/API/V1/${TWOFACTOR_API_KEY}/SMS/${phone}/AUTOGEN`;
    const { data } = await axios.get(url, { timeout: 10000 });
    if (data?.Status !== 'Success' || !data?.Details) {
      throw new Error('2Factor did not accept the request');
    }
    return String(data.Details);
  } catch (err) {
    // err.message only: the full axios error contains the URL with the API key.
    console.error('Send OTP failed:', err.message);
    throw new HttpError(502, 'Could not send the code. Please try again.');
  }
};

// Returns true if 2Factor says the code matched.
export const verifySms = async (sessionId, otp) => {
  let details;
  try {
    const url = `https://2factor.in/API/V1/${TWOFACTOR_API_KEY}/SMS/VERIFY/${encodeURIComponent(
      sessionId
    )}/${encodeURIComponent(otp)}`;
    const { data } = await axios.get(url, { timeout: 10000 });
    details = data?.Details;
  } catch (err) {
    details = err.response?.data?.Details;
    if (!details) {
      console.error('Verify OTP failed:', err.message);
      throw new HttpError(502, 'Could not verify right now. Please try again.');
    }
  }
  return details === 'OTP Matched';
};
