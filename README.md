# YouTube Companion Dashboard

A full-stack MERN application that helps users manage and monitor one of their uploaded YouTube videos in detail. The dashboard provides video metadata management, commenting functionality, note-taking capabilities, and comprehensive event logging.

## Features

- 📹 **Video Details Management**: View and update video title and description
- 💬 **Comment Management**: View comments, post replies, and delete comments
- 📝 **Notes Section**: Store ideas for video improvements in a persistent database
- 📊 **Event Logging**: Track all user actions and interactions
- 📱 **Responsive Design**: Beautiful UI that works on desktop, tablet, and mobile

## Tech Stack

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: MongoDB
- **API**: Google YouTube API v3
- **Additional**: Mongoose ODM, CORS, dotenv

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **HTTP Client**: Axios
- **Styling**: CSS3 with responsive design

## Prerequisites

- Node.js 16+ and npm
- MongoDB (local or MongoDB Atlas)
- YouTube API credentials
- Git

## Installation

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/youtube-dashboard?retryWrites=true&w=majority
PORT=5000
NODE_ENV=development
YOUTUBE_API_KEY=your_youtube_api_key_here
YOUTUBE_CLIENT_ID=your_youtube_client_id_here
YOUTUBE_CLIENT_SECRET=your_youtube_client_secret_here
YOUTUBE_REDIRECT_URI=http://localhost:3000/auth/youtube/callback
SESSION_SECRET=your_session_secret_here
FRONTEND_URL=http://localhost:3000
```

### Frontend Setup

```bash
cd frontend
npm install
```

## Running the Application

### Development Mode

Terminal 1 - Backend:
```bash
cd backend
npm run dev
```

Terminal 2 - Frontend:
```bash
cd frontend
npm run dev
```

The backend will be running on `http://localhost:5000`
The frontend will be running on `http://localhost:3000`

### Production Build

Backend:
```bash
cd backend
npm run build
npm start
```

Frontend:
```bash
cd frontend
npm run build
npm preview
```

## API Endpoints

### Base URL
`http://localhost:5000/api`

### Video Endpoints

#### Get Video Details
```
GET /videos/:videoId
Headers: x-user-id: user-123
Response: {
  _id: ObjectId,
  userId: string,
  videoId: string,
  title: string,
  description: string,
  thumbnail: string,
  viewCount: number,
  likeCount: number,
  commentCount: number,
  publishedAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

#### Update Video Metadata
```
PUT /videos/:videoId
Headers: x-user-id: user-123
Body: {
  title: string,
  description: string
}
Response: Updated video object
```

### Comment Endpoints

#### Get Comments for Video
```
GET /comments/video/:videoId
Headers: x-user-id: user-123
Response: [Comment objects]
```

#### Create Comment
```
POST /comments
Headers: x-user-id: user-123
Body: {
  videoId: string,
  authorName: string,
  text: string
}
Response: Created comment object
```

#### Reply to Comment
```
POST /comments/:commentId/reply
Headers: x-user-id: user-123
Body: {
  authorName: string,
  text: string
}
Response: Updated comment object with new reply
```

#### Delete Comment
```
DELETE /comments/:commentId
Headers: x-user-id: user-123
Response: { message: "Comment deleted", comment: Comment object }
```

#### Delete Reply
```
DELETE /comments/:commentId/reply/:replyId
Headers: x-user-id: user-123
Response: { message: "Reply deleted", comment: Comment object }
```

### Note Endpoints

#### Get Notes for Video
```
GET /notes/video/:videoId
Headers: x-user-id: user-123
Response: [Note objects]
```

#### Create Note
```
POST /notes
Headers: x-user-id: user-123
Body: {
  videoId: string,
  content: string
}
Response: Created note object
```

#### Update Note
```
PUT /notes/:noteId
Headers: x-user-id: user-123
Body: {
  content: string
}
Response: Updated note object
```

#### Delete Note
```
DELETE /notes/:noteId
Headers: x-user-id: user-123
Response: { message: "Note deleted", note: Note object }
```

### Event Log Endpoints

#### Get Event Logs
```
GET /events?limit=50
Headers: x-user-id: user-123
Response: [EventLog objects]
```

## Database Schema

### MongoDB Collections

#### Videos Collection
```json
{
  "_id": ObjectId,
  "userId": String,
  "videoId": String (unique),
  "title": String,
  "description": String,
  "thumbnail": String,
  "viewCount": Number,
  "likeCount": Number,
  "commentCount": Number,
  "publishedAt": Date,
  "createdAt": Date,
  "updatedAt": Date
}
```

#### Comments Collection
```json
{
  "_id": ObjectId,
  "videoId": String (indexed),
  "userId": String,
  "authorName": String,
  "text": String,
  "replies": [
    {
      "_id": ObjectId,
      "userId": String,
      "authorName": String,
      "text": String,
      "createdAt": Date
    }
  ],
  "createdAt": Date,
  "updatedAt": Date
}
```

#### Notes Collection
```json
{
  "_id": ObjectId,
  "videoId": String (indexed),
  "userId": String (indexed),
  "content": String,
  "createdAt": Date,
  "updatedAt": Date
}
```

#### EventLogs Collection
```json
{
  "_id": ObjectId,
  "userId": String (indexed),
  "eventType": Enum["VIEW", "CREATE", "UPDATE", "DELETE", "COMMENT", "REPLY", "AUTH"],
  "resource": Enum["VIDEO", "COMMENT", "NOTE", "USER"],
  "action": String,
  "details": Object (Mixed),
  "createdAt": Date
}
```


### Auth / User Model

The app stores lightweight user records after OAuth consent to persist Google OAuth tokens for performing actions on behalf of the user.

#### Users Collection
```json
{
  "_id": ObjectId,
  "userId": String (generated, used as `x-user-id` header),
  "displayName": String,
  "google": {
    "access_token": String,
    "refresh_token": String,
    "scope": String,
    "token_type": String,
    "expiry_date": Number
  },
  "createdAt": Date,
  "updatedAt": Date
}
```

### OAuth Endpoints

These endpoints are used to link a user's YouTube account with the dashboard.

1. Start OAuth flow (redirects to Google):

```
GET /auth/youtube
```

2. OAuth callback (Google redirects here, server stores tokens and redirects back to frontend):

```
GET /auth/youtube/callback?code=...&state={userId}
```

After a successful callback, the server redirects to the frontend root with `?auth=success&userId={userId}`. The frontend persists `userId` in `localStorage` and sends it in the `x-user-id` header for subsequent API requests.
## Indexes

For optimal query performance, the following indexes are created:

- Videos: `videoId` (unique), `userId`
- Comments: `videoId`, `userId`
- Notes: `videoId`, `userId`
- EventLogs: `userId`

## Environment Variables

### Backend (.env)
```
MONGODB_URI        - MongoDB connection string
PORT              - Server port (default: 5000)
NODE_ENV          - Environment (development/production)
YOUTUBE_API_KEY   - YouTube API key for public data access
YOUTUBE_CLIENT_ID - OAuth 2.0 Client ID
YOUTUBE_CLIENT_SECRET - OAuth 2.0 Client Secret
YOUTUBE_REDIRECT_URI - OAuth 2.0 redirect URI
SESSION_SECRET    - Secret for session management
FRONTEND_URL      - Frontend URL for CORS configuration
```

### Frontend (.env)
```
REACT_APP_API_URL - Backend API URL (default: http://localhost:5000/api)
```

## Deployment

### Backend Deployment (Render)

1. Push code to GitHub
2. Connect repository to Render
3. Set environment variables in Render dashboard
4. Deploy main branch

### Frontend Deployment (Vercel)

1. Push code to GitHub
2. Import project in Vercel
3. Set environment variables
4. Deploy

## Getting YouTube API Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable YouTube Data API v3
4. Create OAuth 2.0 credentials (Web Application)
5. Add authorized redirect URIs
6. Copy Client ID, Client Secret, and API Key to your `.env` file

## How to Use

1. **Start the application** - Run both backend and frontend in development mode
2. **Enter a video ID** - Update the `videoId` in `frontend/src/App.tsx`
3. **View video details** - See title, description, and statistics
4. **Manage comments** - Add, reply to, and delete comments
5. **Take notes** - Store ideas for video improvements
6. **Monitor events** - View all logged actions in the Event Log tab

## Project Structure

```
.
├── backend/
│   ├── src/
│   │   ├── index.ts              # Express server entry point
│   │   ├── config/
│   │   │   └── database.ts       # MongoDB connection
│   │   ├── models/
│   │   │   ├── Video.ts          # Video schema
│   │   │   ├── Comment.ts        # Comment schema
│   │   │   ├── Note.ts           # Note schema
│   │   │   └── EventLog.ts       # EventLog schema
│   │   ├── routes/
│   │   │   ├── videos.ts         # Video routes
│   │   │   ├── comments.ts       # Comment routes
│   │   │   ├── notes.ts          # Note routes
│   │   │   └── events.ts         # Event log routes
│   │   └── services/
│   │       ├── YouTubeService.ts # YouTube API integration
│   │       └── Logger.ts         # Event logging utility
│   ├── .env.example              # Environment template
│   ├── tsconfig.json             # TypeScript config
│   └── package.json              # Dependencies
├── frontend/
│   ├── src/
│   │   ├── main.tsx              # React entry point
│   │   ├── App.tsx               # Main App component
│   │   ├── App.css               # Global styles
│   │   ├── components/
│   │   │   ├── VideoDetails.tsx  # Video display & edit
│   │   │   └── Comments.tsx      # Comments section
│   │   └── services/
│   │       └── api.ts            # API client
│   ├── index.html                # HTML template
│   ├── tsconfig.json             # TypeScript config
│   ├── vite.config.ts            # Vite configuration
│   └── package.json              # Dependencies
└── README.md                     # This file
```

## Deployment

### Prerequisites for Deployment

1. **GitHub Repository**: Push your code to GitHub (public or private)
2. **MongoDB Atlas**: Already set up (your connection string in `.env`)
3. **Google OAuth Credentials**: Already created with updated redirect URI for production
4. **Hosting Accounts**: Create free accounts on deployment platforms (Render/Heroku for backend, Vercel/Netlify for frontend)

### Backend Deployment (Render)

Render provides a free tier with automatic builds and deployments.

**Step 1: Prepare Backend for Deployment**

Update `YOUTUBE_REDIRECT_URI` in your production environment:
- For Render backend URL like `https://your-backend.onrender.com`, set:
  ```env
  YOUTUBE_REDIRECT_URI=https://your-backend.onrender.com/auth/youtube/callback
  ```

**Step 2: Deploy to Render**

1. Go to https://render.com and sign up (free tier available)
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure the service:
   - **Name**: `youtube-dashboard-api` (or your choice)
   - **Region**: Choose closest to you (e.g., Ohio for US)
   - **Branch**: `main`
   - **Runtime**: Node
   - **Build Command**: `cd backend && npm install`
   - **Start Command**: `cd backend && npm start`
5. Add Environment Variables (copy from your local `.env`):
   ```
   MONGODB_URI=mongodb+srv://...
   PORT=5000
   NODE_ENV=production
   YOUTUBE_API_KEY=...
   YOUTUBE_CLIENT_ID=...
   YOUTUBE_CLIENT_SECRET=...
   YOUTUBE_REDIRECT_URI=https://your-backend.onrender.com/auth/youtube/callback
   SESSION_SECRET=generate_a_random_string_here
   FRONTEND_URL=https://your-frontend-domain.vercel.app (or Netlify domain)
   ```
6. Click "Create Web Service"
7. Wait for deployment (visible in logs)
8. Note your backend URL: `https://your-backend.onrender.com`

**Step 3: Update Google OAuth Redirect URI**

In Google Cloud Console:
1. Go to APIs & Services → Credentials → OAuth 2.0 Client IDs
2. Edit your OAuth client
3. Add authorized redirect URI: `https://your-backend.onrender.com/auth/youtube/callback`
4. Save

**Step 4: Create `backend/package.json` build script** (if not already present)

Ensure your `backend/package.json` has:
```json
{
  "scripts": {
    "dev": "ts-node src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js"
  }
}
```

### Frontend Deployment (Vercel)

Vercel is optimized for React/Vite and offers free tier with GitHub integration.

**Step 1: Prepare Frontend for Deployment**

Create `frontend/.env.production` with your production API URL:
```env
VITE_API_URL=https://your-backend.onrender.com/api
```

**Step 2: Deploy to Vercel**

1. Go to https://vercel.com and sign up (free tier available)
2. Click "Add New ..." → "Project"
3. Import your GitHub repository
4. Configure project:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Add Environment Variables:
   ```
   VITE_API_URL=https://your-backend.onrender.com/api
   ```
6. Click "Deploy"
7. Wait for deployment completion
8. Note your frontend URL: `https://your-app-name.vercel.app`

**Step 3: Update Backend CORS**

Once you have your frontend URL, update `backend/src/index.ts` CORS configuration:
```typescript
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  'https://your-app-name.vercel.app',  // Add your production frontend URL
  process.env.FRONTEND_URL || 'http://localhost:3000',
];
```

Commit and push — Render will auto-redeploy.

### Alternative: Frontend Deployment (Netlify)

If you prefer Netlify over Vercel:

1. Go to https://app.netlify.com and sign up
2. Click "Add new site" → "Import an existing project" → Connect GitHub
3. Select your repository
4. Configure:
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
5. Add Environment Variables (Site settings → Build & deploy):
   ```
   VITE_API_URL=https://your-backend.onrender.com/api
   ```
6. Click "Deploy site"

### Production Checklist

After deployment, verify:

- [ ] Backend health check: `https://your-backend.onrender.com/api/health` returns `{ "status": "OK" }`
- [ ] Frontend loads at `https://your-frontend-domain.vercel.app` without errors
- [ ] Sign in with Google works (OAuth redirect succeeds)
- [ ] Video data loads after OAuth
- [ ] Comments can be posted and deleted
- [ ] Notes persist in MongoDB
- [ ] Event logs are recorded in MongoDB
- [ ] MongoDB collections have appropriate indexes

### Environment Variables Reference

**Backend Production (.env on Render)**

| Variable | Example | Notes |
|----------|---------|-------|
| `MONGODB_URI` | `mongodb+srv://user:pwd@cluster.mongodb.net/youtube_dashboard?retryWrites=true&w=majority` | From MongoDB Atlas connection string |
| `PORT` | `5000` | Render assigns automatically; can be left as-is |
| `NODE_ENV` | `production` | Set to production for optimizations |
| `YOUTUBE_API_KEY` | `AIza...` | From Google Cloud Console |
| `YOUTUBE_CLIENT_ID` | `...apps.googleusercontent.com` | From Google Cloud OAuth client |
| `YOUTUBE_CLIENT_SECRET` | `GOCSPX...` | From Google Cloud OAuth client |
| `YOUTUBE_REDIRECT_URI` | `https://your-backend.onrender.com/auth/youtube/callback` | Must match Google OAuth authorized redirect URIs |
| `SESSION_SECRET` | `random_string_123abc` | Generate a strong random string |
| `FRONTEND_URL` | `https://your-frontend-domain.vercel.app` | For CORS configuration |

**Frontend Production (.env.production)**

| Variable | Example | Notes |
|----------|---------|-------|
| `VITE_API_URL` | `https://your-backend.onrender.com/api` | Backend API base URL |

### Monitoring & Debugging

**Render Backend Logs**
- Dashboard → Your service → Logs tab
- Shows real-time backend output and errors

**Vercel Frontend Logs**
- Dashboard → Your project → Deployments → Click a deployment → Logs tab
- Shows build errors and deployment status

**MongoDB Atlas Monitoring**
- Atlas dashboard → Clusters → Activity feed
- Monitor connection count and data usage

### Scaling & Optimization

**For Production Scale**

1. **Backend**: Render free tier has limited resources. Upgrade to Paid plans if needed:
   - Standard instance ($7/month) for more CPU/memory
   - Enable auto-scaling for traffic spikes

2. **Frontend**: Vercel free tier includes CDN edge caching. Scaling is automatic.

3. **Database**: MongoDB Atlas free tier (512MB storage). Upgrade cluster if needed.

4. **Rate Limiting**: Add rate limiting middleware to backend for OAuth and API endpoints.

5. **Caching**: Implement Redis caching (if budget allows) for frequently accessed YouTube video data.

### Troubleshooting Deployment

| Issue | Solution |
|-------|----------|
| Backend deployment fails with `npm: not found` | Check Node version in Render settings; may need to specify Node version in `runtime.txt` or `nvmrc` |
| OAuth redirect URI mismatch | Verify exact URL matches in Google Cloud Console and backend env var (case-sensitive, no trailing slashes) |
| Frontend can't reach backend API | Check CORS on backend; ensure `FRONTEND_URL` includes the correct frontend domain |
| MongoDB connection timeout | Verify IP whitelist in MongoDB Atlas includes Render/Vercel IP ranges (or allow all `0.0.0.0/0` for testing) |
| 502 Bad Gateway on Render | Check backend logs; likely Node process crash or missing dependencies |

## Contributing

Contributions are welcome! Please follow these steps:
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Submit a pull request

## License

MIT License - feel free to use this project for personal and commercial purposes.

## Support

For issues and questions, please open a GitHub issue or contact the maintainers.

## Future Enhancements

- [x] User authentication with OAuth 2.0 (Implemented)
- [ ] Support for multiple videos per user
- [ ] Advanced analytics and insights
- [ ] Scheduled video publishing
- [ ] Comments moderation tools
- [ ] Bulk operations on videos
- [ ] Export data to CSV/PDF
- [ ] Dark mode support
- [ ] Real-time notifications
- [ ] Video performance analytics from YouTube Analytics API
