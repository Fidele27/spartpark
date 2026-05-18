# Technology Stack

## Backend
- **Runtime**: Node.js with Express.js framework
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT tokens + Express sessions with bcryptjs for password hashing
- **Environment**: dotenv for configuration management
- **CORS**: Configured for cross-origin requests from frontend

## Frontend
- **Framework**: React 19 with Vite build tool
- **Styling**: Tailwind CSS 4.2
- **Routing**: React Router DOM 7
- **HTTP Client**: Axios for API communication
- **Icons**: Lucide React
- **Linting**: ESLint with React-specific rules

## Development Tools
- **Backend Dev Server**: Nodemon for auto-restart
- **Frontend Dev Server**: Vite dev server (port 3000)
- **Code Quality**: ESLint for frontend linting

## Common Commands

### Backend (from `backend project/` directory)
```bash
npm run dev     # Start development server with nodemon
npm start       # Start production server
npm run seed    # Seed database with initial data
```

### Frontend (from `frontend project/EPMS-project/` directory)
```bash
npm run dev     # Start Vite dev server on port 3000
npm run build   # Build for production
npm run preview # Preview production build
npm run lint    # Run ESLint
```

## Environment Configuration
- Backend runs on port 5000 (configurable via PORT env var)
- Frontend runs on port 3000 (Vite default)
- MongoDB connection: `mongodb://localhost:27017/EPMS`
- CORS configured to allow frontend origin

## Key Dependencies
- **Backend**: express, mongoose, jsonwebtoken, bcryptjs, cors, express-session
- **Frontend**: react, react-dom, react-router-dom, axios, tailwindcss, lucide-react