# Development Guide

## Project Overview

The YouTube Companion Dashboard is a full-stack MERN application with the following structure:

```
├── backend/          # Express.js API server
├── frontend/         # React dashboard
├── README.md         # Project documentation
├── DEPLOYMENT.md     # Deployment instructions
└── setup.{sh,bat}    # Setup scripts
```

## Quick Start

### Option 1: Automated Setup (Recommended)

**On Windows:**
```bash
./setup.bat
```

**On macOS/Linux:**
```bash
bash setup.sh
```

### Option 2: Manual Setup

1. **Backend Setup**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Edit .env with your configuration
   ```

2. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   ```

## Development Workflow

### Terminal Setup

You'll need 2-3 terminal windows:

**Terminal 1 - Backend Server**
```bash
cd backend
npm run dev
```
Runs on: `http://localhost:5000`

**Terminal 2 - Frontend Dev Server**
```bash
cd frontend
npm run dev
```
Runs on: `http://localhost:3000`

**Terminal 3 (Optional) - Watch TypeScript**
```bash
cd backend
npm run watch  # If you add a watch script
```

### Environment Configuration

Create these files with your credentials:

**backend/.env**
```env
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/youtube-dashboard
PORT=5000
YOUTUBE_API_KEY=your_api_key
YOUTUBE_CLIENT_ID=your_client_id
YOUTUBE_CLIENT_SECRET=your_client_secret
SESSION_SECRET=dev_secret_key
FRONTEND_URL=http://localhost:3000
```

**frontend/.env**
```env
REACT_APP_API_URL=http://localhost:5000/api
```

## Coding Standards

### Backend (TypeScript)

1. **File Organization**
   - Use barrel exports in index files
   - Keep files focused on single responsibility
   - Use async/await for promises

2. **Naming Conventions**
   - Classes: PascalCase
   - Functions/variables: camelCase
   - Constants: UPPER_SNAKE_CASE
   - Database fields: camelCase

3. **Error Handling**
   ```typescript
   try {
     // code
   } catch (error) {
     console.error('Context:', error);
     res.status(500).json({ error: error.message });
   }
   ```

4. **Type Safety**
   - Always define interfaces for objects
   - Use strict TypeScript settings
   - Avoid `any` types

### Frontend (React/TypeScript)

1. **Component Structure**
   - Functional components with hooks
   - Props interfaces for type safety
   - One component per file

2. **Naming Conventions**
   - Component files: PascalCase (VideoDetails.tsx)
   - Hooks: useHookName
   - Constants: UPPER_SNAKE_CASE

3. **React Best Practices**
   - Use useEffect for side effects
   - Memoize expensive components
   - Lift state up when needed
   - Use custom hooks for logic reuse

## Database Operations

### Adding a New Collection

1. Create a schema in `backend/src/models/NewModel.ts`:
   ```typescript
   import mongoose, { Document, Schema } from 'mongoose';
   
   export interface INew extends Document {
     field1: string;
     field2: number;
   }
   
   const newSchema = new Schema<INew>({
     field1: { type: String, required: true },
     field2: { type: Number, default: 0 },
   }, { timestamps: true });
   
   export const New = mongoose.model<INew>('New', newSchema);
   ```

2. Create routes in `backend/src/routes/new.ts`

3. Add routes to `backend/src/index.ts`

## API Development

### Adding a New Endpoint

1. Create/update routes file:
   ```typescript
   import express from 'express';
   
   const router = express.Router();
   
   router.get('/', async (req, res) => {
     try {
       // Implementation
       res.json(data);
     } catch (error) {
       res.status(500).json({ error: error.message });
     }
   });
   
   export default router;
   ```

2. Register in main server file:
   ```typescript
   import newRoutes from './routes/new';
   app.use('/api/new', newRoutes);
   ```

3. Test with curl or Postman

## Frontend Development

### Adding a New Component

1. Create component file in `src/components/NewComponent.tsx`:
   ```typescript
   import React from 'react';
   
   interface NewComponentProps {
     prop1: string;
     onAction: () => void;
   }
   
   const NewComponent: React.FC<NewComponentProps> = ({ prop1, onAction }) => {
     return <div>{prop1}</div>;
   };
   
   export default NewComponent;
   ```

2. Import and use in App.tsx or other components

### Styling

- Use CSS modules or global CSS
- Follow BEM naming convention
- Make components responsive
- Test on different screen sizes

## Testing

### Manual Testing Checklist

1. **Backend**
   - [ ] Server starts without errors
   - [ ] Database connects successfully
   - [ ] All endpoints respond correctly
   - [ ] Error handling works properly

2. **Frontend**
   - [ ] Page loads without errors
   - [ ] All tabs work correctly
   - [ ] Forms submit data properly
   - [ ] UI is responsive

3. **Integration**
   - [ ] Frontend connects to backend
   - [ ] Data displays correctly
   - [ ] All CRUD operations work
   - [ ] Error messages display

### Testing with Postman/Curl

```bash
# Get video details
curl -H "x-user-id: user-123" \
  http://localhost:5000/api/videos/dQw4w9WgXcQ

# Create comment
curl -X POST http://localhost:5000/api/comments \
  -H "x-user-id: user-123" \
  -H "Content-Type: application/json" \
  -d '{
    "videoId": "dQw4w9WgXcQ",
    "authorName": "Test User",
    "text": "Great video!"
  }'

# Get notes
curl -H "x-user-id: user-123" \
  http://localhost:5000/api/notes/video/dQw4w9WgXcQ
```

## Debugging

### Backend Debugging

1. Use `console.log()` for quick debugging
2. Use debugger with VS Code:
   ```json
   {
     "type": "node",
     "request": "launch",
     "program": "${workspaceFolder}/backend/node_modules/.bin/ts-node",
     "args": ["src/index.ts"],
     "restart": true,
     "console": "integratedTerminal"
   }
   ```

3. Check logs in terminal output

### Frontend Debugging

1. Use React DevTools browser extension
2. Use Chrome DevTools Console
3. Check network requests in DevTools Network tab
4. Use `console.log()` for debugging

## Building for Production

### Backend

```bash
cd backend
npm run build
npm start
```

Output goes to `backend/dist/`

### Frontend

```bash
cd frontend
npm run build
```

Output goes to `frontend/dist/`

## Performance Optimization

### Backend
- Add pagination for list endpoints
- Use database indexes
- Implement caching
- Monitor response times

### Frontend
- Use React.memo for components
- Implement code splitting
- Optimize images
- Lazy load components

## Common Issues & Solutions

### MongoDB Connection Error
```
Solution: Check MONGODB_URI in .env and IP whitelist in MongoDB Atlas
```

### CORS Error
```
Solution: Verify FRONTEND_URL matches your frontend domain in backend .env
```

### Port Already in Use
```bash
# Find process using port
lsof -i :5000  # macOS/Linux
netstat -ano | findstr :5000  # Windows

# Kill process
kill -9 <PID>  # macOS/Linux
taskkill /PID <PID> /F  # Windows
```

### Dependencies Update
```bash
# Check for outdated packages
npm outdated

# Update all packages
npm update

# Update specific package
npm install package-name@latest
```

## Documentation

- [README.md](./README.md) - Project overview and API docs
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Deployment guide
- [Backend TypeScript](./backend/tsconfig.json) - TS configuration
- [Frontend Vite Config](./frontend/vite.config.ts) - Build config

## Getting Help

1. Check existing code for examples
2. Review error messages carefully
3. Check browser console for frontend errors
4. Check terminal logs for backend errors
5. Search documentation in README.md

## Contributing

1. Create a feature branch: `git checkout -b feature/new-feature`
2. Make changes following coding standards
3. Test thoroughly
4. Commit with clear messages: `git commit -m "Add new feature"`
5. Push and create pull request

## Resources

- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [React Documentation](https://react.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/)
- [Vite Documentation](https://vitejs.dev/)
- [YouTube API Documentation](https://developers.google.com/youtube/v3)
