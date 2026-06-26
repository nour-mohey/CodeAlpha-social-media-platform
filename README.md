# Pulse — Mini Social Media Platform

A full-stack social media application built with **Express.js**, **MySQL**, and vanilla **HTML/CSS/JavaScript**.

## Project Structure

```
social-media/
├── frontend/
│   ├── assets/
│   │   ├── css/main.css
│   │   ├── js/          # api.js, layout.js, posts.js
│   │   ├── images/
│   │   └── icons/
│   ├── pages/
│   │   ├── login.html
│   │   ├── register.html
│   │   ├── feed.html
│   │   ├── profile.html
│   │   └── edit-profile.html
│   └── index.html
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── uploads/
│   ├── server.js
│   ├── package.json
│   └── .env
├── database/
│   └── social_media.sql
├── README.md
└── .gitignore
```

## Features

- User registration, login, logout (JWT + bcrypt)
- User profiles with bio, avatar upload, follower/following counts
- Posts: create, edit, delete, feed, explore
- Comments: add, delete, display
- Likes: toggle with live counter
- Follow system: follow/unfollow users

## Quick Start

### 1. Set up MySQL

```bash
mysql -u root -p < database/social_media.sql
```

### 2. Configure environment

Edit `backend/.env`:

```env
PORT=3000
JWT_SECRET=your_secret_here
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=social_media
```

### 3. Install & run

```bash
cd backend
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000)

## API Reference

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | — | Register |
| POST | `/api/auth/login` | — | Login |
| POST | `/api/auth/logout` | — | Logout |
| GET | `/api/users/:username` | — | Get profile |
| PUT | `/api/users/me/profile` | ✅ | Update bio |
| POST | `/api/users/me/avatar` | ✅ | Upload avatar |
| POST | `/api/users/:id/follow` | ✅ | Toggle follow |
| GET | `/api/posts/feed` | ✅ | Personalized feed |
| POST | `/api/posts` | ✅ | Create post |
| PUT | `/api/posts/:id` | ✅ | Edit post |
| DELETE | `/api/posts/:id` | ✅ | Delete post |
| POST | `/api/posts/:id/like` | ✅ | Toggle like |
| GET | `/api/comments/post/:postId` | — | List comments |
| POST | `/api/comments` | ✅ | Add comment |
| DELETE | `/api/comments/:id` | ✅ | Delete comment |

## Database Tables

- `users` — accounts and profiles
- `posts` — user posts
- `comments` — post comments
- `followers` — follow relationships
- `likes` — post likes (required for like system)

All tables use foreign keys with `ON DELETE CASCADE`.

## Legacy Files

Previous SQLite/flat structure files are preserved in `backend/_archive/` for reference.
