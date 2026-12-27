# Sigma Embedded — Deployment Guide

This guide walks you through deploying the Sigma Embedded platform on your own server or hosting provider.

---

## Prerequisites

- **Node.js** 18 or later
- **Yarn** package manager
- **PostgreSQL** database (local or managed service)
- A server or hosting provider (VPS, PaaS, or container-based)

---

## 1. Prepare Your Environment Variables

Create a `.env` file in the project root with the following:

```env
# Database
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE_NAME

# Auth
NEXTAUTH_SECRET=your-random-secret-string
NEXTAUTH_URL=https://yourdomain.com
```

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string. Use your hosting provider's database URL. |
| `NEXTAUTH_SECRET` | Random secret for signing auth tokens. Generate one with `openssl rand -base64 32`. |
| `NEXTAUTH_URL` | The public URL where your site will be accessible (e.g. `https://sigmaembedded.com`). |

> **Note:** If you plan to use the email notification features (newsletter welcome emails, contact form alerts), you will also need to configure your email/SMTP credentials in the `.env` file.

---

## 2. Install Dependencies & Build

```bash
# Clone or copy the project to your server
cd sigma-embedded

# Install dependencies
yarn install

# Generate the Prisma client
yarn prisma generate

# Push the database schema (creates tables)
yarn prisma db push

# (Optional) Seed demo data
yarn prisma db seed

# Build for production
yarn build
```

The build output will be in the `.next` directory (or `.build` if configured).

---

## 3. Start the Production Server

```bash
yarn start
```

By default this starts the server on port `3000`. You can change the port with:

```bash
PORT=8080 yarn start
```

---

## 4. Deployment Options

Below are step-by-step instructions for the most common hosting providers.

### Option A — VPS (DigitalOcean, Hetzner, AWS EC2, etc.)

This is the most flexible approach — you get a Linux server and run the app yourself.

1. **SSH into your server** and install Node.js 18+, Yarn, and PostgreSQL (or use a managed database).

2. **Copy the project** to the server (via `scp`, `rsync`, or Git).

3. **Set up environment variables:**
   ```bash
   cp .env.example .env
   nano .env   # Fill in your values
   ```

4. **Install, build, and start:**
   ```bash
   yarn install
   yarn prisma generate
   yarn prisma db push
   yarn build
   yarn start
   ```

5. **Use a process manager** like [PM2](https://pm2.keymetrics.io/) to keep the app running:
   ```bash
   # Install PM2 globally
   npm install -g pm2

   # Start the app
   pm2 start yarn --name "sigma-embedded" -- start

   # Auto-restart on server reboot
   pm2 startup
   pm2 save
   ```

6. **Set up a reverse proxy** with Nginx to serve the app on port 80/443:

   ```nginx
   server {
       listen 80;
       server_name yourdomain.com;

       location / {
           proxy_pass http://127.0.0.1:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

7. **Enable HTTPS** with [Certbot](https://certbot.eff.org/) (free SSL via Let's Encrypt):
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d yourdomain.com
   ```

---

### Option B — Vercel

Vercel is the company behind Next.js and offers a seamless deployment experience.

1. Push your project to a **GitHub/GitLab repository**.

2. Go to [vercel.com](https://vercel.com), sign in, and click **"New Project"**.

3. Import your repository.

4. In the project settings, add your **environment variables** (`DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`).

5. Click **Deploy**. Vercel will automatically build and host the app.

6. Set `NEXTAUTH_URL` to the Vercel-assigned domain (e.g. `https://sigma-embedded.vercel.app`) or your custom domain.

> **Database:** Vercel doesn't include a database. Use a managed PostgreSQL service like [Neon](https://neon.tech), [Supabase](https://supabase.com), [Railway](https://railway.app), or [PlanetScale](https://planetscale.com) (MySQL — would require schema changes).

---

### Option C — Railway

Railway provides both hosting and managed PostgreSQL in one platform.

1. Go to [railway.app](https://railway.app) and create a new project.

2. Add a **PostgreSQL** service — Railway will give you a `DATABASE_URL`.

3. Add a **web service** from your GitHub repo.

4. Set the environment variables in Railway's dashboard.

5. Set the **build command** to:
   ```
   yarn install && yarn prisma generate && yarn prisma db push && yarn build
   ```

6. Set the **start command** to:
   ```
   yarn start
   ```

7. Deploy. Railway assigns a public URL automatically.

---

### Option D — Docker

If your host supports Docker (AWS ECS, Fly.io, Render, self-hosted), create a `Dockerfile`:

```dockerfile
FROM node:18-alpine AS base

# Install dependencies
FROM base AS deps
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

# Build the app
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN yarn prisma generate
RUN yarn build

# Production image
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production

# Copy built assets
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
COPY --from=builder /app/prisma ./prisma

EXPOSE 3000
CMD ["yarn", "start"]
```

Build and run:

```bash
docker build -t sigma-embedded .
docker run -p 3000:3000 --env-file .env sigma-embedded
```

---

### Option E — Render

1. Push your code to GitHub.
2. Create a new **Web Service** on [render.com](https://render.com).
3. Set build command: `yarn install && yarn prisma generate && yarn prisma db push && yarn build`
4. Set start command: `yarn start`
5. Add environment variables in the Render dashboard.
6. Optionally add a **Render PostgreSQL** database.

---

## 5. Database Considerations

### Managed PostgreSQL Providers (Recommended)

If your host doesn't include a database, use one of these:

| Provider | Free Tier | Notes |
|---|---|---|
| [Neon](https://neon.tech) | ✅ Generous | Serverless Postgres, great for Next.js |
| [Supabase](https://supabase.com) | ✅ 500 MB | Postgres + extras (auth, storage) |
| [Railway](https://railway.app) | ✅ Trial | Simple setup, integrated hosting |
| [AWS RDS](https://aws.amazon.com/rds/) | ✅ 12 months | Enterprise-grade, more setup required |

### Running Your Own PostgreSQL

```bash
# Install on Ubuntu/Debian
sudo apt update && sudo apt install postgresql

# Create a database and user
sudo -u postgres psql
CREATE USER sigmauser WITH PASSWORD 'yourpassword';
CREATE DATABASE sigmadb OWNER sigmauser;
\q
```

Your `DATABASE_URL` would be:
```
postgresql://sigmauser:yourpassword@localhost:5432/sigmadb
```

---

## 6. Post-Deployment Checklist

- [ ] Verify `NEXTAUTH_URL` matches your actual public URL
- [ ] Run `yarn prisma db push` to ensure the database schema is up to date
- [ ] Run `yarn prisma db seed` if you want the demo content
- [ ] Test login with the admin account (`admin@sigmaembedded.com` / `admin123`)
- [ ] **Change the default admin password** immediately after first login
- [ ] Update placeholder links (Discord, YouTube, social media) in the admin panel or code
- [ ] Set up SSL/HTTPS (required for secure auth cookies)
- [ ] Configure a custom domain if applicable
- [ ] Test the contact form and newsletter signup

---

## 7. Updating the App

When you make changes and need to redeploy:

```bash
# Pull latest changes (if using Git)
git pull

# Install any new dependencies
yarn install

# Regenerate Prisma client (if schema changed)
yarn prisma generate

# Apply schema changes (if any)
yarn prisma db push

# Rebuild
yarn build

# Restart the server
pm2 restart sigma-embedded
# Or: systemctl restart sigma-embedded
```

---

## 8. Troubleshooting

| Issue | Solution |
|---|---|
| `NEXTAUTH_URL` mismatch errors | Ensure it exactly matches your public URL (including `https://`) |
| Database connection refused | Check `DATABASE_URL`, ensure PostgreSQL is running and accessible |
| Prisma client not found | Run `yarn prisma generate` before building |
| CSS/styles not loading | Clear `.next` folder and rebuild: `rm -rf .next && yarn build` |
| Auth cookies not working | HTTPS is required in production for secure cookies |
| Port already in use | Change port with `PORT=8080 yarn start` or kill the existing process |

---

## Need Help?

If you run into issues, check:
- [Next.js Deployment Docs](https://nextjs.org/docs/deployment)
- [Prisma Deployment Guide](https://www.prisma.io/docs/guides/deployment)
- [NextAuth.js Configuration](https://next-auth.js.org/configuration/options)
