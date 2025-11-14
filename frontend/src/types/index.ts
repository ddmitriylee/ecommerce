export interface User {
  _id: string;
  email: string;
  name: string;
  age?: number;
  gender?: string;
  interests?: string[];
  isAdmin?: boolean;
  createdAt: string;
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  imageUrl?: string;
  createdAt: string;
}

export interface Interaction {
  _id: string;
  userId: string;
  productId: Product | string;
  type: 'view' | 'like' | 'purchase' | 'rating';
  ratingValue?: number;
  createdAt: string;
}

export interface Recommendation {
  product: Product;
  score: number;
}

export interface RecommendationsResponse {
  userId: string;
  recommendations: Recommendation[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  message?: string;
}

