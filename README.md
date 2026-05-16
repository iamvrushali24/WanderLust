# WanderLust

Full-stack listings app using Express, EJS, MongoDB, Cloudinary, and Passport authentication.

## Setup

1. Install dependencies:
   - `npm install`
2. Create environment file:
   - Copy `.env.example` to `.env`
   - Fill Cloudinary + DB credentials
3. Seed local data (optional):
   - `npm run seed`
4. Run app:
   - `npm run dev`

## Required Environment Variables

- `ATLASDB_URL`
- `SESSION_SECRET`
- `PORT`
- `CLOUD_NAME`
- `CLOUD_API_KEY`
- `CLOUD_API_SECRET`

## Deployment Notes

- Use `npm start` as the start command.
- Ensure `NODE_ENV=production` in the hosting platform.
- Set all environment variables in deployment settings.
- Use MongoDB Atlas for production database.
- Verify `/health` endpoint returns status `ok`.
