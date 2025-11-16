/**
 * API Testing Script
 * Run with: ts-node tests/api-tests.ts
 * 
 * This script tests all API endpoints and records response times and status codes
 */

import axios, { AxiosInstance, AxiosError } from 'axios';

const BASE_URL = process.env.API_URL || 'http://localhost:2000';
const API_URL = `${BASE_URL}/api`;

interface TestResult {
  endpoint: string;
  method: string;
  scenario: string;
  expectedStatus: number;
  actualStatus: number;
  responseTime: number;
  passed: boolean;
  error?: string;
}

const results: TestResult[] = [];
let authToken: string = '';
let testUserId: string = '';
let testProductId: string = '';

const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

// Helper function to measure response time
async function measureRequest<T>(
  fn: () => Promise<T>,
  endpoint: string,
  method: string,
  scenario: string,
  expectedStatus: number
): Promise<void> {
  const startTime = Date.now();
  try {
    const response = await fn();
    const responseTime = Date.now() - startTime;
    const actualStatus = (response as any).status || 200;
    
    results.push({
      endpoint,
      method,
      scenario,
      expectedStatus,
      actualStatus,
      responseTime,
      passed: actualStatus === expectedStatus,
    });
    
    console.log(`✓ ${method} ${endpoint} - ${scenario}: ${actualStatus} (${responseTime}ms)`);
  } catch (error) {
    const responseTime = Date.now() - startTime;
    const axiosError = error as AxiosError;
    const actualStatus = axiosError.response?.status || 0;
    
    results.push({
      endpoint,
      method,
      scenario,
      expectedStatus,
      actualStatus,
      responseTime,
      passed: actualStatus === expectedStatus,
      error: axiosError.message,
    });
    
    console.log(`✗ ${method} ${endpoint} - ${scenario}: ${actualStatus} (${responseTime}ms) - ${axiosError.message}`);
  }
}

async function runTests() {
  console.log('Starting API Tests...\n');
  console.log('='.repeat(60));

  // Health Check
  console.log('\n1. Health Check');
  await measureRequest(
    () => axios.get(`${BASE_URL}/health`),
    '/health',
    'GET',
    'Health check',
    200
  );

  // Authentication Tests
  console.log('\n2. Authentication Tests');
  
  // Register
  await measureRequest(
    () => api.post('/auth/register', {
      email: `test${Date.now()}@example.com`,
      password: 'password123',
      name: 'Test User',
    }),
    '/auth/register',
    'POST',
    'Valid registration',
    201
  );

  // Register with duplicate email
  const testEmail = `test${Date.now()}@example.com`;
  await api.post('/auth/register', {
    email: testEmail,
    password: 'password123',
    name: 'Test User',
  });

  await measureRequest(
    () => api.post('/auth/register', {
      email: testEmail,
      password: 'password123',
      name: 'Test User',
    }),
    '/auth/register',
    'POST',
    'Duplicate email',
    400
  );

  // Register with missing fields
  await measureRequest(
    () => api.post('/auth/register', {
      email: 'test@example.com',
    }),
    '/auth/register',
    'POST',
    'Missing fields',
    400
  );

  // Login
  const loginResponse = await api.post('/auth/login', {
    email: testEmail,
    password: 'password123',
  });
  authToken = loginResponse.data.token;
  testUserId = loginResponse.data.user._id;
  api.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;

  await measureRequest(
    () => api.post('/auth/login', {
      email: testEmail,
      password: 'password123',
    }),
    '/auth/login',
    'POST',
    'Valid credentials',
    200
  );

  // Login with invalid credentials
  await measureRequest(
    () => api.post('/auth/login', {
      email: 'nonexistent@example.com',
      password: 'wrongpassword',
    }),
    '/auth/login',
    'POST',
    'Invalid credentials',
    401
  );

  // Get current user
  await measureRequest(
    () => api.get('/auth/me'),
    '/auth/me',
    'GET',
    'Get current user',
    200
  );

  // Products Tests
  console.log('\n3. Products Tests');

  // Get all products
  const productsResponse = await api.get('/products?limit=10');
  if (productsResponse.data.items && productsResponse.data.items.length > 0) {
    testProductId = productsResponse.data.items[0]._id;
  }

  await measureRequest(
    () => api.get('/products'),
    '/products',
    'GET',
    'Get all products',
    200
  );

  await measureRequest(
    () => api.get('/products?page=2&limit=10'),
    '/products',
    'GET',
    'Pagination',
    200
  );

  await measureRequest(
    () => api.get('/products?category=Electronics'),
    '/products',
    'GET',
    'Category filter',
    200
  );

  // Get product by ID
  if (testProductId) {
    await measureRequest(
      () => api.get(`/products/${testProductId}`),
      '/products/:id',
      'GET',
      'Valid product ID',
      200
    );
  }

  await measureRequest(
    () => api.get('/products/507f1f77bcf86cd799439011'),
    '/products/:id',
    'GET',
    'Non-existent product ID',
    404
  );

  // Search Tests
  console.log('\n4. Search Tests');

  await measureRequest(
    () => api.get('/search?q=laptop'),
    '/search',
    'GET',
    'Valid search query',
    200
  );

  await measureRequest(
    () => api.get('/search?q='),
    '/search',
    'GET',
    'Empty query',
    400
  );

  await measureRequest(
    () => api.get('/search'),
    '/search',
    'GET',
    'Missing query',
    400
  );

  // Interactions Tests
  console.log('\n5. Interactions Tests');

  if (testProductId) {
    await measureRequest(
      () => api.post('/interactions', {
        productId: testProductId,
        type: 'view',
      }),
      '/interactions',
      'POST',
      'Create view interaction',
      200
    );

    await measureRequest(
      () => api.post('/interactions', {
        productId: testProductId,
        type: 'like',
      }),
      '/interactions',
      'POST',
      'Create like interaction',
      200
    );

    await measureRequest(
      () => api.post('/interactions', {
        productId: testProductId,
        type: 'rating',
        ratingValue: 4,
      }),
      '/interactions',
      'POST',
      'Create rating interaction',
      200
    );

    await measureRequest(
      () => api.post('/interactions', {
        productId: testProductId,
        type: 'invalid',
      }),
      '/interactions',
      'POST',
      'Invalid interaction type',
      400
    );

    await measureRequest(
      () => api.post('/interactions', {
        productId: '507f1f77bcf86cd799439011',
        type: 'view',
      }),
      '/interactions',
      'POST',
      'Invalid product ID',
      404
    );
  }

  await measureRequest(
    () => api.get('/interactions/me'),
    '/interactions/me',
    'GET',
    'Get user interactions',
    200
  );

  await measureRequest(
    () => api.get('/interactions/me?type=like'),
    '/interactions/me',
    'GET',
    'Filter interactions by type',
    200
  );

  // Recommendations Tests
  console.log('\n6. Recommendations Tests');

  await measureRequest(
    () => api.get('/recommendations/me'),
    '/recommendations/me',
    'GET',
    'Get recommendations',
    200
  );

  await measureRequest(
    () => api.get('/recommendations/me?limit=5'),
    '/recommendations/me',
    'GET',
    'Get recommendations with limit',
    200
  );

  // User Profile Tests
  console.log('\n7. User Profile Tests');

  await measureRequest(
    () => api.put('/users/me', {
      name: 'Updated Name',
      age: 25,
    }),
    '/users/me',
    'PUT',
    'Update profile',
    200
  );

  // Unauthorized Tests
  console.log('\n8. Unauthorized Access Tests');

  const unauthorizedApi = axios.create({
    baseURL: API_URL,
    timeout: 10000,
  });

  await measureRequest(
    () => unauthorizedApi.get('/auth/me'),
    '/auth/me',
    'GET',
    'Unauthorized access',
    401
  );

  await measureRequest(
    () => unauthorizedApi.get('/interactions/me'),
    '/interactions/me',
    'GET',
    'Unauthorized access',
    401
  );

  // Print Summary
  console.log('\n' + '='.repeat(60));
  console.log('\nTest Summary:');
  console.log('='.repeat(60));
  
  const passed = results.filter(r => r.passed).length;
  const failed = results.filter(r => !r.passed).length;
  const avgResponseTime = results.reduce((sum, r) => sum + r.responseTime, 0) / results.length;
  
  console.log(`Total Tests: ${results.length}`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Average Response Time: ${avgResponseTime.toFixed(2)}ms`);
  
  console.log('\nFailed Tests:');
  results.filter(r => !r.passed).forEach(r => {
    console.log(`  ✗ ${r.method} ${r.endpoint} - ${r.scenario}: Expected ${r.expectedStatus}, Got ${r.actualStatus}`);
  });

  console.log('\nResponse Time Summary:');
  const endpointGroups = results.reduce((acc, r) => {
    if (!acc[r.endpoint]) {
      acc[r.endpoint] = [];
    }
    acc[r.endpoint].push(r.responseTime);
    return acc;
  }, {} as Record<string, number[]>);

  Object.entries(endpointGroups).forEach(([endpoint, times]) => {
    const avg = times.reduce((sum, t) => sum + t, 0) / times.length;
    const min = Math.min(...times);
    const max = Math.max(...times);
    console.log(`  ${endpoint}: Avg ${avg.toFixed(2)}ms, Min ${min}ms, Max ${max}ms`);
  });

  // Export results to JSON
  const fs = require('fs');
  fs.writeFileSync(
    'api-test-results.json',
    JSON.stringify(results, null, 2)
  );
  console.log('\nResults saved to api-test-results.json');
}

// Run tests
runTests().catch(console.error);

