# Render and Neon deployment

This application runs as a standard Node.js web service on Render and uses Neon PostgreSQL through Prisma.

## Render service

Create a new Blueprint from this repository and select `render.yaml`. The Blueprint uses the `main` branch, the free plan, automatic deploys, and the following commands.

```text
npm ci && npx prisma generate && npx prisma migrate deploy && npm run build
npm run start:render
```

`start:render` binds Next.js to `0.0.0.0` and uses Render's `PORT` value, with port `10000` as a local fallback.

## Neon database

1. Create a Neon project and database.
2. Copy the pooled connection string into `DATABASE_URL`. Keep `sslmode=require` and use the `-pooler` hostname.
3. Copy the direct connection string into `DIRECT_URL`. This is used by Prisma for migrations.
4. Set the same values in Render's environment settings. Render runs `prisma migrate deploy` during each build.
5. Run the demo seed only when you deliberately want sample content. Set `DEMO_ADMIN_PASSWORD` and `DEMO_USER_PASSWORD` as temporary local or secret-store variables, then run `npx prisma db seed` against the intended database.

## Environment variables

Required values are `DATABASE_URL`, `DIRECT_URL`, `NEXTAUTH_SECRET`, and `NEXTAUTH_URL`.

Optional integrations are `ABACUSAI_API_KEY`, `WEB_APP_ID`, `NOTIF_ID_NEWSLETTER_WELCOME_EMAIL`, `NOTIF_ID_CONTACT_FORM_SUBMISSION`, `AWS_PROFILE`, `AWS_REGION`, `AWS_BUCKET_NAME`, and `AWS_FOLDER_PREFIX`.

The demo seed accepts `DEMO_ADMIN_EMAIL`, `DEMO_ADMIN_PASSWORD`, `DEMO_USER_EMAIL`, and `DEMO_USER_PASSWORD`. These values are never committed.

Generate an authentication secret locally with `openssl rand -base64 32`. Set `NEXTAUTH_URL` to the exact Render service URL, then update it if a custom domain is added.
