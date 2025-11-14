# Quick Start Guide

## Prerequisites

1. **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
2. **MongoDB** - [Download](https://www.mongodb.com/try/download/community) or use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (free tier)

## Installation Steps

### 1. Install Backend Dependencies

```bash
cd backend
npm install
```

### 2. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### 3. Configure Backend

Create a `.env` file in the `backend` directory:

```bash
cd ../backend
touch .env
```

Add the following content to `.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your-secret-key-change-in-production
NODE_ENV=development
```

**Note**: If using MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string.

### 4. Start MongoDB

**Local MongoDB**:
```bash
# macOS (if installed via Homebrew)
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Windows
# Start MongoDB service from Services panel
```

**MongoDB Atlas**: No local setup needed, just use your connection string.

### 5. Seed the Database (Optional but Recommended)

```bash
cd backend
npm run seed
```

This will create:
- 500 test users
- 1,000 products
- Random interactions

**All test users have password**: `password123`

### 6. Start Backend Server

```bash
cd backend
npm run dev
```

Backend will run on `http://localhost:5000`

### 7. Start Frontend Server

Open a new terminal:

```bash
cd frontend
npm run dev
```

Frontend will run on `http://localhost:3000`

## Testing the Application

1. **Register a new account** at `http://localhost:3000/register`
2. **Login** at `http://localhost:3000/login`
3. **Browse products** at `http://localhost:3000/products`
4. **View recommendations** on the home page (after interacting with products)
5. **Search products** using the search bar in the navbar
6. **View profile** at `http://localhost:3000/profile`

## Common Issues

### MongoDB Connection Error

**Error**: `MongoDB connection error`

**Solution**:
- Make sure MongoDB is running
- Check your `MONGODB_URI` in `.env`
- For MongoDB Atlas, ensure your IP is whitelisted

### Port Already in Use

**Error**: `Port 5000 already in use`

**Solution**:
- Change `PORT` in backend `.env` file
- Or kill the process using port 5000:
  ```bash
  # macOS/Linux
  lsof -ti:5000 | xargs kill
  
  # Windows
  netstat -ano | findstr :5000
  taskkill /PID <PID> /F
  ```

### Module Not Found Errors

**Error**: `Cannot find module 'xyz'`

**Solution**:
- Make sure you ran `npm install` in both backend and frontend directories
- Delete `node_modules` and `package-lock.json`, then run `npm install` again

### TypeScript Errors

**Error**: Type errors in IDE

**Solution**:
- These are usually resolved after `npm install`
- Make sure you have TypeScript installed globally: `npm install -g typescript`

## Next Steps

- Read [README.md](./README.md) for detailed documentation
- Read [ARCHITECTURE.md](./ARCHITECTURE.md) for system design
- Read [PERFORMANCE.md](./PERFORMANCE.md) for performance analysis

## API Testing

You can test the API using curl or Postman:

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","name":"Test User"}'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### Get Products (with token)
```bash
curl http://localhost:5000/api/products \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

