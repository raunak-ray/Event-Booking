# Image Uploads & Cloudinary

This document explains how event cover images are stored in development and production, and how the Cloudinary integration is wired through the backend.

## Overview

| Environment | Storage | URL stored in `events.image_url` |
| --- | --- | --- |
| Development / testing | Local disk (`backend/uploads/events/`) | `/uploads/events/<file>` |
| Production (`NODE_ENV=production`) | Cloudinary folder `EventBooking` | `https://res.cloudinary.com/<cloud>/...` |

Production uses Cloudinary because Render's filesystem is ephemeral. Files written to `uploads/` disappear on the next deploy, restart, or free-tier spin-down. Cloudinary keeps the images available independently of the backend instance.

The frontend does not need any special handling: it renders `event.imageUrl` directly, so absolute Cloudinary URLs work without the Next.js `/uploads` rewrite. Cloudinary also returns `Access-Control-Allow-Origin: *`, which keeps the digital ticket PNG capture working.

## Configuration

Add these environment variables to the backend service (locally in `backend/.env`, on Render in the service's **Environment** tab):

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

The variables are optional so the app can start without them. They are only used when `NODE_ENV=production`; development and tests continue to use local disk storage. If production starts without them, a warning is logged and image uploads fail with a clear error.

Do not commit the API secret. `backend/.env` is gitignored; `backend/.env.example` only contains empty placeholders.

## Upload Flow

```mermaid
sequenceDiagram
  actor Admin
  participant Form as CreateEventForm
  participant MW as uploadEventImage (multer)
  participant Cloud as Cloudinary (production only)
  participant Ctl as EventsController + Service
  participant DB as PostgreSQL

  Admin->>Form: Attach a cover image
  Form->>MW: POST /api/events (multipart/form-data)
  MW->>MW: Validate 10MB limit and image MIME type
  alt NODE_ENV=production
    MW->>Cloud: Upload temporary file to folder EventBooking
    Cloud-->>MW: secure_url
    MW->>MW: Delete temporary local file
  else development / testing
    MW->>MW: Keep file in uploads/events/
  end
  MW->>Ctl: req.body.imageUrl = stored URL
  Ctl->>DB: Insert or update event.image_url
  DB-->>Form: Event JSON with absolute or /uploads URL
```

The same middleware handles the dedicated `POST /api/events/upload` endpoint, `POST /api/events`, and `PUT /api/events/:id`.

## Key Files

- [cloudinary.ts](../backend/src/config/cloudinary.ts) — Cloudinary client configuration, folder constant, and `uploadImageToCloudinary`.
- [upload.middleware.ts](../backend/src/middleware/upload.middleware.ts) — multer validation and the production/development storage branch.
- [events.controller.ts](../backend/src/modules/events/events.controller.ts) — returns the URL produced by the middleware.
- [seed-events.ts](../backend/scripts/seed-events.ts) — production seed uploads cover images to Cloudinary; development keeps them on disk.
- [env.ts](../backend/src/config/env.ts) — optional Cloudinary environment validation.
- [.env.example](../backend/.env.example) — documented placeholders.

## Seeding Cover Images

Local development:

```bash
cd backend
npm run seed:events
```

The seed downloads Picsum cover images into `backend/uploads/events/`. Existing events with a local file are skipped.

Production:

```bash
cd backend
NODE_ENV=production npm run seed:events
```

For each seed event, the script downloads the image, uploads it to Cloudinary as `EventBooking/<event-code>`, and updates `events.image_url` with the returned `secure_url`. Rows that already point at Cloudinary are skipped. Run it once against the production database, either from a Render Shell or locally with the production `DATABASE_URL`.

The seed still needs outbound internet access to download the Picsum source images.

## Production Checklist

1. Add `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` to the Render backend service.
2. Deploy the backend so new admin uploads use Cloudinary.
3. Run `NODE_ENV=production npm run seed:events` against the production database if existing events still have `/uploads/...` URLs.
4. Verify an image URL:

   ```bash
   curl -I "https://res.cloudinary.com/<cloud>/image/upload/.../EventBooking/con-2026-01.jpg"
   ```

   Expect `200` and `access-control-allow-origin: *`.

## Limitations

- Deleting an event does not delete its Cloudinary asset.
- Failed event creation after a successful image upload can leave an orphaned Cloudinary asset.
- Local development continues to use the ephemeral `uploads/` directory; only production is Cloudinary-backed.
