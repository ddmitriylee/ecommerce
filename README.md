# E-Commerce Web App with Personalized Recommendations

A full-stack e-commerce application with collaborative filtering-based product recommendations, built with Node.js, Express, MongoDB, and React.

## Features

- **User Authentication**: Registration and login with JWT-based authentication
- **Product Catalog**: Browse products with pagination and category filtering
- **User Interactions**: Track views, likes, purchases, and ratings
- **Personalized Recommendations**: Collaborative filtering algorithm to suggest products
- **Search Functionality**: Full-text search across product names, descriptions, and categories
- **User Profile**: View profile and interaction history
- **Performance Optimized**: MongoDB indexes and efficient aggregation pipelines

## Tech Stack

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens) + bcrypt for password hashing
- **API**: RESTful JSON API

### Frontend
- **Framework**: React 19 with TypeScript
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **State Management**: React Context API
- **Build Tool**: Vite

## Project Structure

```
assignment6/
├── backend/
│   ├── src/
│   │   ├── models/          # MongoDB models (User, Product, Interaction)
│   │   ├── routes/          # API route handlers
│   │   ├── middleware/      # Authentication middleware
│   │   ├── config/          # Database configuration
│   │   ├── scripts/         # Seed script for testing
│   │   └── index.ts         # Entry point
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable components (Navbar)
│   │   ├── pages/           # Page components
│   │   ├── context/         # React Context (Auth)
│   │   ├── api/             # API client
│   │   ├── types/           # TypeScript types
│   │   └── App.tsx          # Main app component
│   └── package.json
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your-secret-key-change-in-production
NODE_ENV=development
```

4. Make sure MongoDB is running on your system.

5. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

### Database Seeding

To seed the database with test data (500 users, 1000 products, and random interactions):

```bash
cd backend
npm run seed
```

This will:
- Create 500 users
- Create 1000 products across 10 categories
- Generate random interactions (views, likes, purchases, ratings) for each user
- Run performance tests and display results

**Note**: All seeded users have the password `password123`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires auth)

### Products
- `GET /api/products` - Get all products (supports pagination and category filter)
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create product (for seeding)
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Search
- `GET /api/search?q=query&category=optional` - Search products

### Interactions
- `POST /api/interactions` - Create interaction (requires auth)
- `GET /api/interactions/me` - Get user's interactions (requires auth)

### Recommendations
- `GET /api/recommendations/me?limit=10` - Get personalized recommendations (requires auth)

### Users
- `PUT /api/users/me` - Update user profile (requires auth)

## Data Models

### User
```typescript
{
  _id: ObjectId
  email: string (unique)
  passwordHash: string
  name: string
  age?: number
  gender?: string
  interests?: string[]
  createdAt: Date
}
```

### Product
```typescript
{
  _id: ObjectId
  name: string
  description: string
  category: string
  price: number
  imageUrl?: string
  createdAt: Date
}
```

### Interaction
```typescript
{
  _id: ObjectId
  userId: ObjectId (ref: User)
  productId: ObjectId (ref: Product)
  type: "view" | "like" | "purchase" | "rating"
  ratingValue?: number (1-5, required if type is "rating")
  createdAt: Date
}
```

## Recommendation Algorithm

The application uses **user-based collaborative filtering**:

1. **User-Item Matrix**: Builds a matrix of user preferences based on interactions
   - Purchases are weighted 3x
   - Likes are weighted 2x
   - Ratings use their numeric value (1-5)
   - Views are weighted 1x

2. **Similarity Calculation**: Uses cosine similarity to find users with similar preferences

3. **Recommendation Generation**: 
   - Finds top 20 similar users
   - Aggregates products liked/purchased by similar users
   - Excludes products the user has already interacted with
   - Returns top-N products sorted by recommendation score

4. **Fallback**: If user has no interactions, returns popular products based on interaction counts

## Performance Optimizations

### MongoDB Indexes

1. **Users Collection**:
   - `email: 1` (unique index)

2. **Products Collection**:
   - Text index on `name`, `description`, and `category` for search
   - `category: 1` for filtering
   - `createdAt: -1` for sorting

3. **Interactions Collection**:
   - `userId: 1, createdAt: -1` (compound) for user history queries
   - `productId: 1` for product-based queries
   - `userId: 1, productId: 1, type: 1` (compound) for duplicate prevention
   - `userId: 1, type: 1` (compound) for filtered user interactions

### Query Optimizations

- Aggregation pipelines for recommendation calculations
- Efficient pagination with skip/limit
- Lean queries where full documents aren't needed
- Indexed search queries

## Performance Testing

The seed script includes basic performance measurements:

- Recommendations query latency
- Search query latency
- Product list query latency

Run `npm run seed` in the backend directory to see performance metrics with the seeded data.

## Environment Variables

### Backend (.env)
- `PORT` - Server port (default: 5000)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `NODE_ENV` - Environment (development/production)

## Development

### Backend
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run seed` - Seed database

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## License

ISC

