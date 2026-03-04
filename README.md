# Domain-Based Skill Assessment Platform

A full-stack MERN application for skill assessment with real-time code execution, automatic certificate generation, and comprehensive analytics.

## Features

### Student Features
- 🎓 Domain-based skill testing (MCQs + Programming)
- 💻 Real-time code compilation and testing
- 📊 Instant results with detailed breakdown
- 🏆 Automatic PDF certificate generation
- 📤 Upload external certificates
- 📈 Progress tracking dashboard

### Admin Features
- 👥 Student management
- 📊 Score analytics with charts
- 🏅 Real-time rankings/leaderboard
- 📁 Certificate management
- ✏️ Domain CRUD operations
- 📈 Dashboard with statistics

## Tech Stack

**Frontend:**
- React.js
- React Router
- Tailwind CSS
- Monaco Editor (code editing)
- Chart.js (analytics)
- Axios

**Backend:**
- Node.js
- Express.js
- MongoDB + Mongoose
- JWT Authentication
- Multer (file uploads)
- PDFKit (certificate generation)
- Judge0 API (code execution)

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (running locally or MongoDB Atlas)
- Judge0 API key (get from https://rapidapi.com/judge0-official/api/judge0-ce)

### Setup Steps

1. **Clone the repository**
```bash
cd "e:/Domain-Based Skill Assessment Platform"
```

2. **Install backend dependencies**
```bash
cd server
npm install
```

3. **Install frontend dependencies**
```bash
cd ../client
npm install
```

4. **Configure environment variables**

Edit `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/skill-assessment
JWT_SECRET=your_jwt_secret_key_change_this_in_production_12345
JWT_EXPIRE=7d

# Judge0 API (for code execution)
JUDGE0_API_URL=https://judge0-ce.p.rapidapi.com
JUDGE0_API_KEY=your_judge0_api_key_here
JUDGE0_API_HOST=judge0-ce.p.rapidapi.com

CLIENT_URL=http://localhost:3000
```

Edit `client/.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

5. **Seed the database**
```bash
cd server
npm run seed
```

## Running the Application

### Start Backend Server
```bash
cd server
npm run dev
```
Server runs on http://localhost:5000

### Start Frontend
```bash
cd client
npm start
```
Frontend runs on http://localhost:3000

## Default Credentials

**Admin:**
- Email: admin@skillassess.com
- Password: Admin@123

**Student:**
- Email: john@example.com
- Password: Test@123

## API Endpoints

### Authentication
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - Login
- GET `/api/auth/profile` - Get user profile

### Student Routes
- GET `/api/student/domains` - Get all domains
- GET `/api/student/domains/:id` - Get domain by ID
- POST `/api/student/test/submit` - Submit test
- GET `/api/student/test/results` - Get test results
- POST `/api/student/certificates/upload` - Upload certificate
- GET `/api/student/certificates` - Get my certificates
- GET `/api/student/certificates/download/:id` - Download certificate

### Admin Routes
- GET `/api/admin/dashboard` - Dashboard statistics
- GET `/api/admin/students` - Get all students
- GET `/api/admin/students/:id` - Get student by ID
- GET `/api/admin/rankings` - Get student rankings
- GET `/api/admin/domain-stats` - Get domain statistics
- GET `/api/admin/certificates` - Get all certificates
- POST `/api/admin/domains` - Create domain
- PUT `/api/admin/domains/:id` - Update domain
- DELETE `/api/admin/domains/:id` - Delete domain

## Project Structure

```
project-root/
├── client/                 # React frontend
│   ├── public/
│   └── src/
│       ├── components/     # Reusable components
│       ├── pages/          # Page components
│       ├── context/        # Context providers
│       ├── utils/          # Utilities
│       └── App.js
├── server/                 # Node.js backend
│   ├── config/            # Configuration files
│   ├── controllers/       # Route controllers
│   ├── models/            # Mongoose models
│   ├── routes/            # API routes
│   ├── middleware/        # Custom middleware
│   ├── utils/             # Utility functions
│   └── server.js
└── uploads/               # File storage
    ├── certificates/      # Generated certificates
    └── user-certificates/ # Uploaded certificates
```

## Key Features Explained

### Real-Time Code Execution
- Uses Judge0 API for secure sandboxed code execution
- Supports JavaScript, Python, Java, C++
- Runs test cases and provides immediate feedback

### Certificate Generation
- Automatic PDF generation using PDFKit
- Professional design with unique certificate IDs
- Download functionality for all certificates

### Score Calculation
- MCQ: 1 point per correct answer
- Programming: Evaluated using test cases
- Pass threshold: 80% (configurable)

### Analytics
- Domain-wise statistics
- Student rankings (highest to lowest)
- Visual charts using Chart.js
- Recent activity tracking

## Security Features
- Password hashing with bcrypt
- JWT token authentication
- Role-based access control
- Input validation and sanitization
- File upload validation
- CORS configuration

## Browser Support
- Chrome (recommended)
- Firefox
- Safari
- Edge

## License
MIT

## Support
For issues or questions, please open an issue on the repository.
