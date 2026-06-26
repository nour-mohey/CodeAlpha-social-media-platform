# Social Media Backend

This backend uses Express.js and MySQL for the social media app.

## Setup

1. Create a MySQL database and update the credentials in .env.
2. Import the schema from ../database/social_media.sql.
3. Start the server:

```bash
npm install
npm start
```

## API Endpoints

- POST /api/auth/register
- POST /api/auth/login
- GET /api/posts/feed
- GET /api/posts/explore
- POST /api/posts
- POST /api/comments
- GET /api/users/:username
