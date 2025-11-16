# Deployment Guide

## Quick Start for Deployment

### Prerequisites
- GitHub account with your repository
- Render account (backend)
- Vercel account (frontend)
- MongoDB Atlas account (database)

## Step 1: Set Up MongoDB Atlas

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account or log in
3. Create a new cluster (free tier available)
4. Create a database user with a strong password
5. Get your connection string and add it to your `.env` file

## Step 2: Deploy Backend to Render

### Option A: Using Render Web Service

1. Push your code to GitHub
2. Go to [Render](https://render.com/)
3. Click "New +" → "Web Service"
4. Select your GitHub repository
5. Configure:
   - **Name**: youtube-dashboard-api
   - **Environment**: Node
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
6. Add Environment Variables:
   - `MONGODB_URI`
   - `YOUTUBE_API_KEY`
   - `YOUTUBE_CLIENT_ID`
   - `YOUTUBE_CLIENT_SECRET`
   - `YOUTUBE_REDIRECT_URI`
   - `SESSION_SECRET`
   - `FRONTEND_URL` (your Vercel domain)
   - `NODE_ENV=production`
7. Click "Create Web Service"

### Option B: Using Railway.app

1. Go to [Railway.app](https://railway.app/)
2. Click "Start a New Project"
3. Select "Deploy from GitHub repo"
4. Choose your repository
5. Add environment variables in the Variables section
6. Deploy

## Step 3: Deploy Frontend to Vercel

1. Go to [Vercel](https://vercel.com/)
2. Click "New Project"
3. Select your GitHub repository
4. Configure:
   - **Framework Preset**: Vite
   - **Root Directory**: ./frontend
5. Add Environment Variables:
   - `REACT_APP_API_URL=https://your-backend-url.onrender.com/api`
6. Click "Deploy"

## Step 4: Verify Deployment

### Backend Health Check
```
curl https://your-backend-url.onrender.com/api/health
```

Expected response:
```json
{
  "status": "OK",
  "timestamp": "2024-11-16T10:30:00.000Z"
}
```

### Frontend Access
Visit: `https://your-frontend-url.vercel.app`

## Environment Variables Summary

### Backend (Render/Railway)
```
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/youtube-dashboard
PORT=5000
NODE_ENV=production
YOUTUBE_API_KEY=your_key
YOUTUBE_CLIENT_ID=your_client_id
YOUTUBE_CLIENT_SECRET=your_client_secret
YOUTUBE_REDIRECT_URI=https://your-frontend.vercel.app/auth/youtube/callback
SESSION_SECRET=your_random_secret
FRONTEND_URL=https://your-frontend.vercel.app
```

### Frontend (Vercel)
```
REACT_APP_API_URL=https://your-backend.onrender.com/api
```

## Monitoring & Logs

### Render Logs
1. Go to your Render service dashboard
2. Click on your web service
3. View logs in the "Logs" tab

### Vercel Logs
1. Go to your Vercel project
2. Click "Deployments" tab
3. View build logs and runtime errors

## Troubleshooting

### MongoDB Connection Issues
- Verify connection string is correct
- Check IP whitelist in MongoDB Atlas (add 0.0.0.0/0 for all IPs)
- Ensure database user has correct permissions

### CORS Errors
- Verify `FRONTEND_URL` matches your frontend domain
- Check that CORS middleware is enabled in backend

### API Not Found
- Verify `REACT_APP_API_URL` is correct in frontend
- Check that backend is running and healthy
- Review network requests in browser DevTools

## Performance Optimization

### Frontend
- Render builds optimized bundles automatically
- Enable caching in Vercel settings
- Monitor Core Web Vitals in Vercel Analytics

### Backend
- Monitor response times in Render logs
- Add database indexes for frequently queried fields
- Consider upgrading from free tier for production use

## Cost Considerations

### Render (Backend)
- Free tier: Limited resources, may have cold starts
- Paid tier: Starting ~$7/month for production-grade services

### Vercel (Frontend)
- Free tier: Sufficient for most projects
- Paid tier: For additional features and bandwidth

### MongoDB Atlas
- Free tier: 5GB storage, good for development/small projects
- Paid tier: Starting ~$57/month for production clusters

## Scaling for Production

1. **Database**: Upgrade MongoDB cluster to dedicated instance
2. **Backend**: Switch to paid Render plan for faster cold starts
3. **Frontend**: Consider Vercel Pro for advanced analytics
4. **CDN**: Enable edge caching for static assets
5. **Monitoring**: Set up error tracking (Sentry.io)

## Security Best Practices

1. ✅ Use environment variables for all secrets
2. ✅ Enable HTTPS (automatic on Render/Vercel)
3. ✅ Restrict MongoDB IP access to your backend service
4. ✅ Use strong session secrets
5. ✅ Validate and sanitize all user inputs
6. ✅ Keep dependencies updated
7. ✅ Use rate limiting for API endpoints

## Continuous Deployment

Both Render and Vercel support automatic deployments:
- Push to main branch → Automatic deployment
- Set up deploy previews for pull requests
- Configure deployment notifications

## Next Steps

After deployment:
1. Test all API endpoints from production URL
2. Monitor logs for errors
3. Set up alerts for critical issues
4. Plan for database backup and recovery
5. Document any production-specific configurations
