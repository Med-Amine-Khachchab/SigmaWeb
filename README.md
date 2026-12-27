# Sigma Embedded - Community & Learning Platform

A modern full-stack web application for the Sigma Embedded community — a platform dedicated to teaching embedded systems, electronics, microcontrollers, and IoT.

## Features

### Public Pages
- **Home** — Hero section, featured blogs, stats, newsletter subscription
- **Blog** — Full blog system with search, category filters, sorting, pagination, likes, comments, saves, and social sharing
- **Team** — Member profiles with roles, bios, and social links
- **Media** — Photo gallery with category filters, lightbox preview, and YouTube video section
- **Contact** — Partnership/collaboration form with inquiry types and FAQ

### User Features
- Registration and login with secure password hashing
- Like, save/bookmark, and comment on blog posts
- Edit and delete own comments
- User profile management (name, bio, password change)
- View saved/bookmarked posts

### Admin Dashboard
- Overview statistics (blogs, likes, comments, saves, messages, team, subscribers)
- Blog management (create, edit, delete, publish/unpublish with markdown support)
- Category and tag management
- Comment moderation
- Contact message inbox
- Team member management
- Media gallery management

### Technical Features
- Role-based access control (User / Admin)
- JWT authentication via NextAuth
- SEO metadata and Open Graph tags per blog post
- Dynamic sitemap and robots.txt
- Email notifications (newsletter welcome, contact form alerts to admins)
- Responsive design (mobile, tablet, desktop)
- Dark theme with circuit-board/electronics visual aesthetic
- Reading time calculation
- Markdown blog content rendering
- Toast notifications
- Loading skeletons
- Custom 404 page

## Getting Started

### Prerequisites
- Node.js 20+
- PostgreSQL database such as Neon
- npm package manager

### Environment Variables

Create a `.env` file in the project root with:

```env
DATABASE_URL=postgresql://user:password@host:5432/dbname
DIRECT_URL=postgresql://user:password@host:5432/dbname
NEXTAUTH_SECRET=your-secret-key
NEXTAUTH_URL=http://localhost:3000
```

### Installation

```bash
# Install dependencies
npm ci

# Generate Prisma client
npx prisma generate

# Apply committed migrations
npx prisma migrate deploy

# Seed demo data
npx prisma db seed

# Start development server
npm run dev
```

### Demo data

The seed script creates non-production demo users only when `DEMO_ADMIN_PASSWORD` and `DEMO_USER_PASSWORD` are supplied in the environment. Keep those values local or in a deployment secret store, then run `npx prisma db seed` manually against the intended database.

## Configurable Placeholders

The following items use placeholder values that you can update:

- **Discord invite link** — Search for `#` Discord links in components and replace with your actual invite URL
- **YouTube channel** — Update the YouTube section in the Media page with your channel ID/link
- **Social media links** — Update footer and team member social links
- **Contact email** — Update displayed email in the Contact page

## Project Structure

```
app/
├── (main)/          # Public pages (Home, Blog, Team, Media, Contact, Profile)
├── admin/           # Admin dashboard and management pages
├── api/             # API routes (blogs, comments, likes, saves, profile, etc.)
├── login/           # Authentication pages
├── signup/
components/          # Shared UI components (Navbar, Footer, etc.)
lib/                 # Utilities (auth, db, helpers, markdown)
prisma/              # Database schema
scripts/             # Seed scripts
```

## Database Models

- **User** — Authentication, roles (USER/ADMIN)
- **BlogPost** — Articles with markdown content, categories, tags
- **Category / Tag** — Blog organization
- **BlogLike** — User likes (unique per user per post)
- **BlogSave** — User bookmarks (unique per user per post)
- **Comment** — User comments on posts
- **TeamMember** — Team profiles
- **MediaGallery** — Event/project photos
- **ContactMessage** — Partnership inquiries
- **EmailSubscriber** — Newsletter subscriptions

## License

All rights reserved — Sigma Embedded.
