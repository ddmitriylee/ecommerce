import axios from 'axios';
import type { AuthResponse, User, Product, Interaction, RecommendationsResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:2000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  register: async (data: { email: string; password: string; name: string }): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/register', data);
    return response.data;
  },

  login: async (data: { email: string; password: string }): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/login', data);
    return response.data;
  },

  getMe: async (): Promise<User> => {
    const response = await apiClient.get<User>('/auth/me');
    return response.data;
  },
};

// Products API
export const productsAPI = {
  getAll: async (params?: { page?: number; limit?: number; category?: string }) => {
    const response = await apiClient.get<{ items: Product[]; total: number; page: number; limit: number }>(
      '/products',
      { params }
    );
    return response.data;
  },

  getById: async (id: string): Promise<Product> => {
    const response = await apiClient.get<Product>(`/products/${id}`);
    return response.data;
  },

  create: async (data: { name: string; description: string; category: string; price: number; imageUrl?: string }): Promise<Product> => {
    const response = await apiClient.post<Product>('/products', data);
    return response.data;
  },

  update: async (id: string, data: { name?: string; description?: string; category?: string; price?: number; imageUrl?: string }): Promise<Product> => {
    const response = await apiClient.put<Product>(`/products/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/products/${id}`);
  },
};

// Search API
export const searchAPI = {
  search: async (query: string, category?: string) => {
    const response = await apiClient.get<{ items: Product[] }>('/search', {
      params: { q: query, category },
    });
    return response.data;
  },
};

// Interactions API
export const interactionsAPI = {
  create: async (data: {
    productId: string;
    type: 'view' | 'like' | 'purchase' | 'rating';
    ratingValue?: number;
  }) => {
    const response = await apiClient.post('/interactions', data);
    return response.data;
  },

  getMyInteractions: async (params?: { type?: string; limit?: number }) => {
    const response = await apiClient.get<{ items: Interaction[] }>('/interactions/me', { params });
    return response.data;
  },
};

// Recommendations API
export const recommendationsAPI = {
  getMyRecommendations: async (limit?: number): Promise<RecommendationsResponse> => {
    const response = await apiClient.get<RecommendationsResponse>('/recommendations/me', {
      params: { limit },
    });
    return response.data;
  },
};

// Users API
export const usersAPI = {
  updateProfile: async (data: { name?: string; age?: number; gender?: string; interests?: string[] }): Promise<User> => {
    const response = await apiClient.put<User>('/users/me', data);
    return response.data;
  },
};

// Admin API
export const adminAPI = {
  getUsers: async (params?: { page?: number; limit?: number }) => {
    const response = await apiClient.get<{ items: User[]; total: number; page: number; limit: number }>(
      '/admin/users',
      { params }
    );
    return response.data;
  },

  getUser: async (id: string): Promise<User> => {
    const response = await apiClient.get<User>(`/admin/users/${id}`);
    return response.data;
  },

  updateUser: async (id: string, data: { name?: string; email?: string; age?: number; gender?: string; interests?: string[]; isAdmin?: boolean }): Promise<User> => {
    const response = await apiClient.put<User>(`/admin/users/${id}`, data);
    return response.data;
  },

  deleteUser: async (id: string): Promise<void> => {
    await apiClient.delete(`/admin/users/${id}`);
  },

  getProducts: async (params?: { page?: number; limit?: number }) => {
    const response = await apiClient.get<{ items: Product[]; total: number; page: number; limit: number }>(
      '/admin/products',
      { params }
    );
    return response.data;
  },

  getStats: async () => {
    const response = await apiClient.get<{
      users: number;
      products: number;
      interactions: number;
      interactionsByType: Array<{ _id: string; count: number }>;
    }>('/admin/stats');
    return response.data;
  },
};

export default apiClient;

