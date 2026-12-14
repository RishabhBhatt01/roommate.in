import nodemailer from 'nodemailer';
import axios from 'axios';
import {
  MAIL_PROVIDER,
  GMAIL_USER,
  GMAIL_APP_PASSWORD,
  BREVO_API_KEY,
  MAIL_FROM,
} from '../config/envConfig.js';

// To change provider later, change MAIL_PROVIDER and the keys in .env.
// The rest of the app only calls sendMail().
let gmailTransport;
const getGmail = () => {
  if (!gmailTransport) {
    gmailTransport = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD },
    });
  }
  return gmailTransport;
};

export const sendMail = async ({ to, subject, text }) => {
  if (MAIL_PROVIDER === 'brevo') {
    try {
      await axios.post(
        'https://api.brevo.com/v3/smtp/email',
        {
          sender: { name: 'roommate.in', email: MAIL_FROM },
          to: [{ email: to }],
          subject,
          textContent: text,
        },
        {
          headers: { 'api-key': (BREVO_API_KEY || '').trim() },
          timeout: 10000,
        }
      );
    } catch (err) {
      console.error('Brevo error:', err.response?.status, err.response?.data);
      throw err;
    }
    return;
  }
  await getGmail().sendMail({
    from: `"roommate.in" <${GMAIL_USER}>`,
    to,
    subject,
    text,
  });
};