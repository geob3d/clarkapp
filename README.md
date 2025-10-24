# ClarkApp - Full-Stack Linktree Clone

A complete, production-ready Linktree clone built with Remix, PostgreSQL, and TypeScript. Share all your links in one beautiful, customizable page.

## Features

### User Features
- **User Authentication** - Secure registration and login with bcrypt password hashing
- **Custom Profile Pages** - Beautiful, responsive link pages at `yourdomain.com/username`
- **Link Management** - Easy-to-use dashboard for adding, editing, and organizing links
- **Click Tracking** - Real-time analytics for every link click
- **Social Following** - Follow other users and build your network
- **Profile Customization** - Custom display names, bios, and avatar URLs

### Admin Features
- **User Management** - View, manage, and moderate user accounts
- **Link Moderation** - Monitor and manage all links across the platform
- **Admin Dashboard** - Comprehensive overview of platform statistics
- **Role Management** - Promote/demote admin users

### Technical Features
- **PostgreSQL with Raw SQL** - Full control over database queries with the `pg` library
- **Session-based Authentication** - Secure cookie sessions
- **TypeScript** - Type-safe codebase throughout
- **Responsive Design** - Works beautifully on mobile and desktop
- **SEO Optimized** - Meta tags and semantic HTML
- **Click Analytics** - Detailed tracking with IP, user agent, and referrer data

## Tech Stack

- **Framework**: [Remix](https://remix.run/) - Full-stack React framework
- **Database**: PostgreSQL with raw SQL queries
- **Runtime**: Node.js 18+
- **Language**: TypeScript
- **Authentication**: bcryptjs + cookie sessions
- **Styling**: Inline styles (easily replaceable with Tailwind or CSS modules)

## Database Schema

### Tables

- **users** - User accounts and profiles
- **links** - User-created links with click tracking
- **follows** - User follow relationships
- **sessions** - Authentication sessions
- **link_clicks** - Detailed click analytics
- **social_links** - Social media profile links

## Getting Started

### Prerequisites

- Node.js 18 or higher
- PostgreSQL 12 or higher
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd clarkapp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up PostgreSQL database**
   ```bash
   # Create a PostgreSQL database
   createdb clarkapp

   # Or using psql
   psql -U postgres
   CREATE DATABASE clarkapp;
   ```

4. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and set:
   ```env
   DATABASE_URL=postgresql://user:password@localhost:5432/clarkapp
   SESSION_SECRET=$(openssl rand -base64 32)
   NODE_ENV=development
   ```

5. **Run database migrations**
   ```bash
   npm run db:migrate
   ```

6. **Start the development server**
   ```bash
   npm run dev
   ```

7. **Open your browser**
   ```
   http://localhost:3000
   ```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run typecheck` - Run TypeScript type checking
- `npm run db:migrate` - Run database migrations

## Project Structure

```
clarkapp/
├── app/
│   ├── lib/                    # Utilities
│   │   ├── db.server.ts       # Database connection
│   │   └── auth.server.ts     # Authentication utilities
│   ├── models/                 # Database models (raw SQL)
│   │   ├── user.server.ts
│   │   ├── link.server.ts
│   │   ├── follow.server.ts
│   │   └── analytics.server.ts
│   ├── routes/                 # Remix routes
│   │   ├── _index.tsx         # Landing page
│   │   ├── login.tsx          # Login page
│   │   ├── register.tsx       # Registration page
│   │   ├── dashboard.tsx      # User dashboard
│   │   ├── dashboard.analytics.tsx  # Analytics page
│   │   ├── admin.tsx          # Admin panel
│   │   └── $username.tsx      # Public profile page
│   ├── root.tsx               # App root
│   ├── entry.client.tsx       # Client entry
│   └── entry.server.tsx       # Server entry
├── migrations/                 # SQL migrations
│   └── 001_initial_schema.sql
├── scripts/
│   └── migrate.ts             # Migration runner
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## Usage

### Creating Your First Account

1. Navigate to `/register`
2. Enter username, email, and password
3. You'll be redirected to your dashboard

### Adding Links

1. Go to your dashboard at `/dashboard`
2. Fill out the "Add New Link" form
3. Links appear immediately on your public profile

### Viewing Your Profile

- Your public profile is at `/{your-username}`
- Share this URL anywhere!

### Analytics

- View detailed analytics at `/dashboard/analytics`
- See click counts, unique visitors, and daily trends

### Admin Access

To make a user an admin, update the database directly:

```sql
UPDATE users SET is_admin = true WHERE username = 'your-username';
```

Then access the admin panel at `/admin`

## API Routes

All routes use Remix's action/loader pattern:

- `POST /register` - Create new account
- `POST /login` - Login
- `GET /logout` - Logout
- `GET /:username` - View public profile
- `POST /:username` - Follow/unfollow user, record clicks
- `GET /dashboard` - User dashboard
- `POST /dashboard` - Manage links
- `GET /dashboard/analytics` - View analytics
- `GET /admin` - Admin panel
- `POST /admin` - Admin actions

## Security Features

- **Password Hashing** - bcrypt with salt rounds
- **SQL Injection Protection** - Parameterized queries
- **Session Security** - HTTP-only cookies
- **CSRF Protection** - Built into Remix forms
- **XSS Protection** - React's built-in escaping

## Database Queries

All database interactions use raw SQL for maximum flexibility and performance. Examples:

```typescript
// Create a link
await query(
  `INSERT INTO links (user_id, title, url, description, position)
   VALUES ($1, $2, $3, $4, $5) RETURNING *`,
  [userId, title, url, description, position]
);

// Get user's links
await query(
  `SELECT * FROM links WHERE user_id = $1 ORDER BY position ASC`,
  [userId]
);

// Track analytics
await query(
  `INSERT INTO link_clicks (link_id, user_id, ip_address, user_agent)
   VALUES ($1, $2, $3, $4)`,
  [linkId, userId, ipAddress, userAgent]
);
```

## Deployment

### Environment Variables (Production)

```env
DATABASE_URL=postgresql://user:password@host:5432/clarkapp
SESSION_SECRET=<strong-random-string>
NODE_ENV=production
```

### Build and Deploy

```bash
npm run build
npm start
```

### Platforms

ClarkApp can be deployed to:
- **Fly.io** - Recommended for full-stack apps
- **Railway** - Easy PostgreSQL integration
- **Render** - Simple deployment
- **Vercel/Netlify** - With external PostgreSQL
- **VPS** - Any Node.js compatible server

## Customization

### Styling

The app uses inline styles for simplicity. To customize:

1. **Add Tailwind CSS**
   ```bash
   npm install -D tailwindcss
   npx tailwindcss init
   ```

2. **Use CSS Modules**
   - Vite supports CSS modules out of the box
   - Create `.module.css` files

3. **Add a UI Library**
   - Radix UI
   - Chakra UI
   - shadcn/ui

### Features to Add

- Email verification
- Password reset
- Image uploads for avatars
- Custom themes
- Link scheduling
- QR code generation
- Social media integration
- Custom domains

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

For issues, questions, or contributions, please open an issue on GitHub.

## Acknowledgments

Built with:
- [Remix](https://remix.run/)
- [PostgreSQL](https://www.postgresql.org/)
- [TypeScript](https://www.typescriptlang.org/)
- [bcryptjs](https://github.com/dcodeIO/bcrypt.js)

---

Made with ❤️ using ClarkApp
