# Cloudflare deployment status

This project is a Next.js 14 full-stack application. It includes API routes, NextAuth, and Prisma. The regular production build passes with `npm run build`.

Cloudflare Pages' Next.js adapter requires dynamic routes to run on the Edge Runtime. The current authentication stack imports Node's `crypto` module, and Prisma uses the standard Node client. The adapter build therefore fails until authentication and database access are migrated to Cloudflare-compatible services.

## Required migration before a full Pages deployment

- Replace NextAuth's Node runtime path with an Edge-compatible authentication implementation.
- Replace the standard Prisma client with a Cloudflare-supported database integration, such as Prisma Accelerate or a D1/Hyperdrive setup.
- Add `export const runtime = 'edge'` to all dynamic pages and API routes after those migrations.

The repository contains the adapter and the intended build settings so that the migration can be completed without changing the Cloudflare project configuration.

## Planned Pages settings after the migration

- Framework preset: Next.js
- Production branch: `main`
- Build command: `npx @cloudflare/next-on-pages@1`
- Build output directory: `.vercel/output/static`
- Compatibility flag: `nodejs_compat`

The adapter package is deprecated by Cloudflare in favor of the OpenNext adapter. A new full-stack deployment should use Cloudflare's current OpenNext workflow if the project is migrated beyond Pages.
