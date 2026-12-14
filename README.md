# roommate.in

A room-rental website for India. Owners list rooms, and tenants search and call the owner directly. Nothing is charged yet.

## Features

- Search by city, locality or landmark, by GPS ("Near Me"), or by pin code
- Autocomplete that suggests places from live listings
- Filters: room type, furnishing, gender preference, rent range, distance
- Shareable searches: the URL holds the search, so refresh and back keep it
- Listings with 3 to 10 photos, details, amenities, and the owner's phone for logged-in tenants
- One account per person: anyone can become an owner from their profile
- Login with phone code, email code, Google, or password
- Owner tools: create, edit, publish, hide and delete listings, and manage photos

## Tech stack

| Part | Tools |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS 4, React Router, Axios |
| Backend | Node.js (ES modules), Express 4, Mongoose |
| Database | MongoDB Atlas |
| Auth | JWT in an httpOnly cookie, Google OAuth |
| Phone codes | 2Factor.in |
| Email codes | Brevo (web API) or Gmail (Nodemailer) |
| Photos | Cloudinary |
| Address lookup | Nominatim (in-memory cache) |
| Security | helmet, rate limits, hashed email codes, CSRF state check on Google login |

## Project structure

```
roommate.in/
├── Backend/     Express API, models, controllers, routes, utils
├── Frontend/    React app (Vite)
├── .vscode/
└── README.md
```

## Getting started

Requirements: Node 22, a MongoDB Atlas database, and accounts for Cloudinary and 2Factor.in. Google OAuth and Brevo (or Gmail) are needed for those login methods.

### Backend

```powershell
cd Backend
npm install
npm run migrate-phase2   # run once
npm run sync-indexes
npm run dev
```

The terminal should print `Mongo DataBase Connected`. Then open `http://localhost:5000/health`, which should return:

```json
{"status":"ok","db":"connected"}
```

### Frontend

```powershell
cd Frontend
npm install
npm run dev
```

The app opens at `http://localhost:5173`.

To test on a phone on the same Wi-Fi, run `npx vite --host` and open the Network URL it prints. The frontend API base URL and `CLIENT_URL` in the backend `.env` must then use your laptop's IP instead of `localhost`.

## Environment variables

Create `Backend/.env`. Never commit it or share its values.

Required:

- `MONGO_URI`
- `JWT_SECRET_KEY` (32 or more characters)
- `TWOFACTOR_API_KEY`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Optional (defaults exist):

- `CLIENT_URL`
- `SERVER_URL`
- `PORT`
- `NODE_ENV`
- `COOKIE_SAMESITE` (set to `none` if frontend and backend are on different sites; needs HTTPS)

Google login:

- `GOOGLE_WEB_CLIENT_ID`
- `GOOGLE_WEB_CLIENT_SECRET`

Email codes:

- `MAIL_PROVIDER` (`brevo` or `gmail`)
- Brevo: `BREVO_API_KEY`, `MAIL_FROM` (a sender verified in Brevo)
- Gmail: `GMAIL_USER`, `GMAIL_APP_PASSWORD`

The server checks required variables at startup.

### Email notes

- Render's free tier blocks SMTP ports, so use `MAIL_PROVIDER=brevo` when deployed.
- Brevo blocks unknown IP addresses for API keys by default. For a host with changing IPs, deactivate this under Security, Authorized IPs, and keep the key private.
- Brevo API keys expire after 90 days without use.

## API overview

Public:

- `GET /api/rooms/public`
- `GET /api/rooms/suggest?q=` (rate limited)

Logged in:

- `GET /api/rooms/search`, `GET /api/rooms/:id`
- `GET /api/me`
- `POST /api/become-owner`
- `POST /api/link/phone/send`, `POST /api/link/phone/verify`, `GET /api/link/google`

Owner:

- `GET /api/my-listings`
- `POST /api/listings`, `PATCH /api/listings/:id`, `DELETE /api/listings/:id`
- `POST /api/listings/:id/publish`, `POST /api/listings/:id/hide`
- `POST /api/listings/:id/photos`, `DELETE /api/listings/:id/photos/:photoId`

Auth:

- Phone: `send-otp`, `verify-otp`
- Email: `auth/email/send`, `auth/email/verify`
- Others: `login`, `logout`, `password`, `auth/google`

### Search parameters

`GET /api/rooms/search` accepts `lat`, `lng`, `range` (default 25 km, max 200), `pincode`, `city`, `roomType`, `furnishing`, `gender`, `minRent`, `maxRent`, `page` and `limit` (max 30). Only live listings are searched. GPS results are nearest first, and other results are newest first. Typed text is split into words, and every word must match the city, district, landmark or state.

## Data model

- **users:** account details, linked phone and Google, owner flag
- **listings:** `ownerId`, `roomType` (single, shared, pg, flat), rent, deposit, furnishing, gender preference, available-from, city, district, state, pin code, landmark, amenities, description, photos, GeoJSON `location` (2dsphere index), and `status` (draft, live, hidden)
- **otpsessions** and **emailcodes:** short-lived login codes (email codes are stored hashed and expire after 10 minutes)

## Design

Forest green `#123C32`, ivory `#FAF8F1`, orange `#E85A0C`, sage `#EAF1EC`. Light theme with the Bricolage Grotesque font.

In `src/index.css` the old color names were kept with new values. `white` maps to forest, so use `bg-[#ffffff]` or `text-ivory` instead of `bg-white` or `text-white`.

## Deployment (planned)

- Frontend on Vercel, backend on Render
- Set all backend variables in Render's environment settings, never in GitHub
- Use `COOKIE_SAMESITE=none` with HTTPS when the two sites differ
- Replace the remaining hardcoded `http://localhost:5000` URLs with `lib/api.js` before deploying

## Known limitations

- No automatic tests yet
- No moderation, reporting or admin panel; a listing goes live with 3 photos
- Any logged-in user can see a live owner's phone number
- Changing a password does not ask for the old one
- Autocomplete only suggests places that already have live listings
- Nominatim is limited to about 1 request per second, and its cache clears on restart
- City searches depend on how owners spell the city (for example "Bangalore" vs "Bengaluru")
- Legacy `owners` and `rooms` collections are unused and should be deleted or encrypted

## Roadmap

Payments, reports, verified badges, an admin panel, email from a custom domain, and a decision on Aadhaar handling.