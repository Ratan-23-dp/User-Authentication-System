# User Authentication System

A clean MERN stack User Authentication System using React, Express, MongoDB, JWT, and bcrypt.

## Features

- User registration with bcrypt password hashing
- Login with email and password
- JWT token generation with expiration (`JWT_EXPIRES_IN`)
- Protected dashboard route verified by JWT middleware
- Role-based authorization (`user` and `admin`)
- Logout functionality

## Project Structure

```text
User_Authentication_System/
├── client/          # React + Vite frontend (Deploy on Vercel)
└── server/          # Express + Mongoose backend (Deploy on Render)
```

## Run Locally

### 1. Backend (`server`)

```bash
cd server
npm install
```

Create `server/.env` (copy from `server/.env.example`):

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1h
CLIENT_URL=http://localhost:5173
```

Start the server:

```bash
npm run dev
```

### 2. Frontend (`client`)

```bash
cd client
npm install
```

Create `client/.env` (copy from `client/.env.example`):

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

---

## Deployment Guide (MongoDB Atlas + Render + Vercel)

### Step 1: MongoDB Atlas

1. Create a free cluster on MongoDB Atlas.
2. Under **Database Access**, create a database user with username and password.
3. Under **Network Access**, add `0.0.0.0/0` (Allow Access from Anywhere) so Render can connect.
4. Copy the connection string and replace `<username>` and `<password>`.

### Step 2: Deploy Backend on Render

1. Push this repository to GitHub.
2. In Render, click **New + -> Web Service** and connect your GitHub repo.
3. Use these settings:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Add Environment Variables:
   - `MONGO_URI` = your Atlas connection string
   - `JWT_SECRET` = a strong random string
   - `JWT_EXPIRES_IN` = `1h`
   - `CLIENT_URL` = `http://localhost:5173` (update this to your Vercel URL after Step 3)
5. Deploy and copy your Render URL (for example, `https://your-api.onrender.com`).

### Step 3: Deploy Frontend on Vercel

1. In Vercel, click **Add New -> Project** and import the same GitHub repo.
2. Use these settings:
   - **Root Directory**: `client`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Add Environment Variable:
   - `VITE_API_URL` = your Render backend URL (for example, `https://your-api.onrender.com`)
4. Deploy and copy your Vercel URL (for example, `https://your-app.vercel.app`).

### Step 4: Connect CORS on Render

Go back to Render -> **Environment**, set `CLIENT_URL` to your Vercel URL (for example, `https://your-app.vercel.app`), and save changes so Render redeploys with your live frontend origin.
