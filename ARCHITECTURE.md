# Architecture & Design Documentation

## System Architecture

### Overview

The application follows a traditional three-tier architecture:

1. **Presentation Layer**: React frontend (TypeScript)
2. **Application Layer**: Express.js REST API (TypeScript)
3. **Data Layer**: MongoDB NoSQL database

### Communication Flow

```
User Browser
    ↓
React Frontend (Port 3000)
    ↓ HTTP/REST
Express Backend (Port 5000)
    ↓ Mongoose ODM
MongoDB Database
```

## Database Design

### NoSQL Model Choice

MongoDB was chosen as the NoSQL database for the following reasons:

1. **Flexible Schema**: Easy to add new fields to models without migrations
2. **Document-Oriented**: Natural fit for product catalogs and user profiles
3. **Scalability**: Horizontal scaling capabilities
4. **Rich Querying**: Aggregation pipelines for complex recommendation queries
5. **JSON-like Structure**: Seamless integration with JavaScript/TypeScript

### Collections & Relationships

#### 1. Users Collection

**Purpose**: Store user account information and profiles

**Schema**:
```javascript
{
  _id: ObjectId,
  email: string (unique, indexed),
  passwordHash: string,
  name: string,
  age?: number,
  gender?: string,
  interests?: string[],
  createdAt: Date
}
```

**Indexes**:
- `email: 1` (unique) - Fast login lookups

**Relationships**:
- One-to-many with Interactions (via userId)

#### 2. Products Collection

**Purpose**: Store product catalog information

**Schema**:
```javascript
{
  _id: ObjectId,
  name: string,
  description: string,
  category: string,
  price: number,
  imageUrl?: string,
  createdAt: Date
}
```

**Indexes**:
- Text index on `name`, `description`, `category` - Full-text search
- `category: 1` - Category filtering
- `createdAt: -1` - Recent products sorting

**Relationships**:
- One-to-many with Interactions (via productId)

#### 3. Interactions Collection

**Purpose**: Store all user-product interactions (views, likes, purchases, ratings)

**Schema**:
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  productId: ObjectId (ref: Product),
  type: "view" | "like" | "purchase" | "rating",
  ratingValue?: number (1-5),
  createdAt: Date
}
```

**Indexes**:
- `userId: 1, createdAt: -1` - User history queries
- `productId: 1` - Product popularity queries
- `userId: 1, productId: 1, type: 1` - Prevent duplicates
- `userId: 1, type: 1` - Filtered user interactions

**Relationships**:
- Many-to-one with Users (via userId)
- Many-to-one with Products (via productId)

### Design Decisions

1. **Single Interactions Collection**: Instead of separate collections for views, likes, and purchases, we use a single collection with a `type` field. This simplifies queries and allows easy addition of new interaction types.

2. **Embedded vs Referenced**: We use references (ObjectIds) rather than embedding because:
   - Products and users can have many interactions
   - Avoids data duplication
   - Allows efficient updates to products/users without touching interaction documents

3. **No Orders Collection**: For simplicity, purchases are stored as interactions. In a production system, you might want a separate orders collection with order details, shipping info, etc.

## Recommendation Engine

### Collaborative Filtering Approach

**Type**: User-based Collaborative Filtering

### Algorithm Steps

1. **Build User-Item Matrix**
   - Extract all user interactions (likes, purchases, ratings)
   - Create a matrix where rows = users, columns = products
   - Weight interactions:
     - Purchase = 3
     - Like = 2
     - Rating = ratingValue (1-5)
     - View = 1

2. **Calculate User Similarity**
   - For the target user, create a preference vector
   - For each other user, create their preference vector
   - Calculate cosine similarity between vectors:
     ```
     similarity = (A · B) / (||A|| × ||B||)
     ```
   - Cosine similarity ranges from 0 (no similarity) to 1 (identical preferences)

3. **Find Similar Users**
   - Sort users by similarity score
   - Select top 20 most similar users

4. **Generate Recommendations**
   - For each similar user, get their liked/purchased products
   - Calculate recommendation score:
     ```
     score = Σ (similarity × interaction_weight)
     ```
   - Exclude products the user has already interacted with
   - Sort by score and return top-N

5. **Fallback Strategy**
   - If user has no interactions: return popular products (most interactions)
   - If no similar users found: return popular products

### Why User-Based?

- **Interpretability**: Easy to explain ("Users like you also liked...")
- **Cold Start**: Handles new products well (if similar users liked it, recommend it)
- **Diversity**: Can recommend products from different categories

### Alternative Approaches Considered

1. **Item-Based Collaborative Filtering**: 
   - Would find similar products instead of similar users
   - Better for large user bases, but more complex to implement
   - Future enhancement possibility

2. **Content-Based Filtering**:
   - Would use product features (category, description) and user preferences
   - Requires more product metadata
   - Could be combined with collaborative filtering (hybrid approach)

3. **Matrix Factorization**:
   - More advanced, requires machine learning libraries
   - Better for very large datasets
   - Overkill for this project scope

### Performance Considerations

- **In-Memory Computation**: Similarity calculations done in memory for speed
- **Top-K Similar Users**: Only consider top 20 similar users to reduce computation
- **Caching Opportunity**: Similarity scores could be precomputed and cached
- **Scalability**: For very large datasets, consider:
  - Precomputed similarity matrices
  - Batch processing
  - Distributed computing (Spark, etc.)

## API Design

### RESTful Principles

- **Resources**: `/products`, `/users`, `/interactions`
- **HTTP Methods**: GET (read), POST (create), PUT (update), DELETE (delete)
- **Status Codes**: 200 (success), 201 (created), 400 (bad request), 401 (unauthorized), 404 (not found), 500 (server error)
- **JSON**: All requests and responses use JSON

### Authentication

- **JWT Tokens**: Stateless authentication
- **Token Storage**: Frontend stores in localStorage
- **Token Transmission**: Bearer token in Authorization header
- **Token Expiry**: 7 days (configurable)

### Error Handling

- Consistent error response format:
  ```json
  {
    "error": "Error message"
  }
  ```

## Frontend Architecture

### Component Structure

```
App
├── AuthProvider (Context)
├── Router
│   ├── Navbar
│   └── Routes
│       ├── Home
│       ├── Login
│       ├── Register
│       ├── Products
│       ├── ProductDetails
│       ├── Search
│       └── Profile
```

### State Management

- **React Context**: Global authentication state
- **Local State**: Component-specific state (forms, loading, etc.)
- **No Global State Library**: Redux/Zustand not needed for this scope

### API Client

- Centralized Axios instance
- Automatic token injection via interceptors
- Type-safe API methods with TypeScript

## Security Considerations

1. **Password Hashing**: bcrypt with salt rounds (10)
2. **JWT Secrets**: Environment variable, should be strong in production
3. **Input Validation**: Basic validation on required fields
4. **CORS**: Configured for frontend origin
5. **SQL Injection**: Not applicable (NoSQL), but input sanitization still important

## Scalability Considerations

### Current Limitations

1. **In-Memory Recommendations**: Similarity calculations done on-the-fly
2. **Single Server**: No load balancing
3. **Database**: Single MongoDB instance

### Future Enhancements

1. **Caching**: Redis for frequently accessed data
2. **Precomputed Recommendations**: Background jobs to precompute similarity scores
3. **Database Sharding**: For very large datasets
4. **CDN**: For product images
5. **Microservices**: Split recommendation engine into separate service
6. **Message Queue**: For async recommendation generation

## Testing Strategy

### Current State

- Manual testing via seed script
- Performance measurements in seed script

### Recommended Additions

1. **Unit Tests**: Jest for backend routes and utilities
2. **Integration Tests**: API endpoint testing
3. **E2E Tests**: Cypress/Playwright for frontend flows
4. **Load Testing**: k6 or Artillery for performance testing

## Deployment Considerations

### Environment Variables

- Separate `.env` files for development/production
- Never commit `.env` files
- Use secrets management in production (AWS Secrets Manager, etc.)

### Build Process

- Backend: TypeScript compilation to JavaScript
- Frontend: Vite build to static files
- Can deploy frontend to CDN (Vercel, Netlify)
- Backend to cloud (AWS, Heroku, Railway)

### Database

- MongoDB Atlas for managed MongoDB
- Connection pooling
- Backup strategy

