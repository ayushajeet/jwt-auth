# JWT Authentication System

A full-stack JWT authentication app using **Node.js + Express** backend and **React** frontend.

## Features
- ✅ Register / Login
- ✅ JWT Access Token (15 min expiry)
- ✅ Refresh Token (7 day expiry)
- ✅ Auto token refresh via Axios interceptor
- ✅ Protected dashboard route
- ✅ Logout invalidates refresh token
- ✅ Password hashing with bcrypt

## Project Structure
```
jwt-auth/
├── backend/
│   ├── server.js        # Express server + all routes
│   └── package.json
└── frontend/
    ├── src/
    │   ├── App.js       # React UI (Auth + Dashboard)
    │   ├── App.css      # Styles
    │   ├── api.js       # Axios client with interceptors
    │   └── index.js
    └── package.json
```

## API Endpoints
| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login, get tokens |
| POST | /api/auth/refresh | Refresh access token |
| POST | /api/auth/logout | Invalidate refresh token |
| GET | /api/dashboard | Protected route (needs Bearer token) |

## How to Run

### Backend
```bash
cd backend
npm install
node server.js
# Runs on http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
npm start
# Runs on http://localhost:3000
```

## How JWT Flow Works
1. User registers → password hashed with bcrypt
2. User logs in → gets **access token** (15min) + **refresh token** (7days)
3. Frontend stores tokens in localStorage
4. Every API request sends `Authorization: Bearer <accessToken>`
5. If access token expires (403), Axios interceptor auto-refreshes it
6. Logout removes refresh token from server's store
