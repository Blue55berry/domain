# Quick Start Guide

## Prerequisites
- Node.js v14+ installed
- MongoDB running (locally or Atlas)
- Judge0 API key from https://rapidapi.com/judge0-official/api/judge0-ce

## Installation Steps

### 1. Install Backend Dependencies
```powershell
cd server
npm install
```

### 2. Install Frontend Dependencies
```powershell
cd ../client
npm install
```

### 3. Configure Environment Variables

**server/.env:**
- Update MONGODB_URI with your MongoDB connection string
- Add your JUDGE0_API_KEY from RapidAPI
- Keep other defaults or customize as needed

**client/.env:**
- Default API URL is http://localhost:5000/api
- Update if your backend runs on different port

### 4. Seed the Database
```powershell
cd server
npm run seed
```

### 5. Start the Application

**Terminal 1 - Backend:**
```powershell
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```powershell
cd client
npm start
```

## Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api

## Login Credentials

**Admin Panel:**
- Email: admin@skillassess.com
- Password: Admin@123

**Student Panel:**
- Email: john@example.com
- Password: Test@123

## Features to Try

1. **Student Flow:**
   - Login as student
   - Browse available domains
   - Take a test (JavaScript recommended)
   - Use "Run Code" button to test programming solutions
   - Submit test and view results
   - Download certificate if passed

2. **Admin Flow:**
   - Login as admin
   - View dashboard with statistics and charts
   - Check student rankings
   - View domain analytics
   - Manage domains (add/edit/delete)

## Troubleshooting

**MongoDB Connection Error:**
- Ensure MongoDB is running
- Check MONGODB_URI in server/.env

**Judge0 API Errors:**
- Verify API key is correct in server/.env
- Check API quota on RapidAPI dashboard

**Port Already in Use:**
- Change PORT in server/.env (default 5000)
- Update REACT_APP_API_URL in client/.env accordingly

**Build Errors:**
- Delete node_modules and package-lock.json
- Run npm install again

## Next Steps

- Explore all features
- Try different domains
- Test with multiple students
- Review analytics and rankings
- Customize domains and questions

For detailed documentation, see README.md
