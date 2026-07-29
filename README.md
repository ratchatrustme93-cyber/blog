# blog

Personal blog — vanilla HTML/JS frontend served statically by an Express backend, with a Postgres-backed admin panel for writing posts.

## Stack

- **Backend:** Express + raw `pg` (no ORM)
- **Frontend:** Vanilla HTML/CSS/JS, served from `public/` (no build step)
- **DB:** PostgreSQL (`blog_db`)
- **Auth:** JWT (admins only — no public user registration)

## Getting started

```bash
npm install
npm run db:init   # first time only — creates tables + seeds default admin
npm run dev        # nodemon, http://localhost:3000
```

Requires a `.env` file (see `.env` for the expected keys: `DATABASE_URL`, `JWT_SECRET`, `PORT`).

Default admin credentials after `db:init`: `admin` / `admin1234` — change the password after first login.

## Project structure

```
server.js         Express app entry point
routes/           auth, posts, comments, upload
db/               pool.js (pg Pool) + schema.sql
middleware/       auth middleware (JWT verification)
public/           static site + admin/ SPA
```

## API

| Method | Route                | Auth | Description             |
|--------|-----------------------|------|--------------------------|
| POST   | `/api/auth/login`     | –    | Admin login              |
| GET    | `/api/posts`          | –    | List published posts     |
| GET    | `/api/posts/:slug`    | –    | Get single post by slug  |
| GET    | `/api/posts/admin/all`| ✅    | List all posts (admin)   |
| POST   | `/api/posts`          | ✅    | Create post               |
| PUT    | `/api/posts/:id`      | ✅    | Update post                |
| DELETE | `/api/posts/:id`      | ✅    | Delete post                |
| GET    | `/api/comments/:postId` | –  | List comments for a post |
| POST   | `/api/comments/:postId` | –  | Add a comment              |
| DELETE | `/api/comments/:id`   | ✅    | Delete comment              |
| POST   | `/api/upload`         | ✅    | Upload image                |

Admin SPA is served at `/admin/*`.

## Database

Tables: `admins`, `posts` (title, slug, content, tags, lat/lng for location, published flag), `comments`.
Schema lives in `db/schema.sql`.
