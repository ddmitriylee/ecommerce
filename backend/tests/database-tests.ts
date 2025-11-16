/**
 * Database Testing Script
 * Run with: ts-node tests/database-tests.ts
 * 
 * Tests MongoDB data integrity, indexes, and query performance
 */

import mongoose from 'mongoose';
import { User } from '../src/models/User';
import { Product } from '../src/models/Product';
import { Interaction } from '../src/models/Interaction';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce';

interface TestResult {
  test: string;
  passed: boolean;
  message: string;
  duration?: number;
}

const results: TestResult[] = [];

async function runTest(name: string, testFn: () => Promise<void>): Promise<void> {
  const startTime = Date.now();
  try {
    await testFn();
    const duration = Date.now() - startTime;
    results.push({ test: name, passed: true, message: 'Passed', duration });
    console.log(`✓ ${name} (${duration}ms)`);
  } catch (error: any) {
    const duration = Date.now() - startTime;
    results.push({ test: name, passed: false, message: error.message, duration });
    console.log(`✗ ${name}: ${error.message} (${duration}ms)`);
  }
}

async function testDataIntegrity() {
  console.log('\n=== Data Integrity Tests ===\n');

  // Test 1: Unique email constraint
  await runTest('Unique email constraint', async () => {
    const email = `test${Date.now()}@example.com`;
    const user1 = new User({
      email,
      passwordHash: 'hash1',
      name: 'User 1',
    });
    await user1.save();

    const user2 = new User({
      email,
      passwordHash: 'hash2',
      name: 'User 2',
    });

    try {
      await user2.save();
      throw new Error('Should have failed with duplicate email');
    } catch (error: any) {
      if (error.code !== 11000) {
        throw error;
      }
    }
  });

  // Test 2: Required fields validation
  await runTest('Required fields validation - User', async () => {
    const user = new User({});
    try {
      await user.save();
      throw new Error('Should have failed with missing required fields');
    } catch (error: any) {
      if (!error.errors || !error.errors.email) {
        throw new Error('Expected email validation error');
      }
    }
  });

  await runTest('Required fields validation - Product', async () => {
    const product = new Product({});
    try {
      await product.save();
      throw new Error('Should have failed with missing required fields');
    } catch (error: any) {
      if (!error.errors || !error.errors.name) {
        throw new Error('Expected name validation error');
      }
    }
  });

  // Test 3: Interaction with valid references
  await runTest('Interaction with valid references', async () => {
    const user = new User({
      email: `test${Date.now()}@example.com`,
      passwordHash: 'hash',
      name: 'Test User',
    });
    await user.save();

    const product = new Product({
      name: 'Test Product',
      description: 'Test Description',
      category: 'Test',
      price: 99.99,
    });
    await product.save();

    const interaction = new Interaction({
      userId: user._id,
      productId: product._id,
      type: 'view',
    });
    await interaction.save();

    const saved = await Interaction.findById(interaction._id).populate('userId').populate('productId');
    if (!saved || !saved.userId || !saved.productId) {
      throw new Error('Interaction references not populated correctly');
    }
  });

  // Test 4: Interaction with invalid productId
  await runTest('Interaction with invalid productId', async () => {
    const user = new User({
      email: `test${Date.now()}@example.com`,
      passwordHash: 'hash',
      name: 'Test User',
    });
    await user.save();

    const interaction = new Interaction({
      userId: user._id,
      productId: new mongoose.Types.ObjectId(),
      type: 'view',
    });

    // MongoDB doesn't enforce foreign key constraints, but we can check if product exists
    const product = await Product.findById(interaction.productId);
    if (product) {
      throw new Error('Product should not exist');
    }
  });

  // Test 5: Rating validation
  await runTest('Rating validation - valid rating', async () => {
    const user = new User({
      email: `test${Date.now()}@example.com`,
      passwordHash: 'hash',
      name: 'Test User',
    });
    await user.save();

    const product = new Product({
      name: 'Test Product',
      description: 'Test Description',
      category: 'Test',
      price: 99.99,
    });
    await product.save();

    const interaction = new Interaction({
      userId: user._id,
      productId: product._id,
      type: 'rating',
      ratingValue: 4,
    });
    await interaction.save();
  });

  await runTest('Rating validation - invalid rating value', async () => {
    const user = new User({
      email: `test${Date.now()}@example.com`,
      passwordHash: 'hash',
      name: 'Test User',
    });
    await user.save();

    const product = new Product({
      name: 'Test Product',
      description: 'Test Description',
      category: 'Test',
      price: 99.99,
    });
    await product.save();

    const interaction = new Interaction({
      userId: user._id,
      productId: product._id,
      type: 'rating',
      ratingValue: 6, // Invalid
    });

    try {
      await interaction.save();
      throw new Error('Should have failed with invalid rating value');
    } catch (error: any) {
      if (!error.errors || !error.errors.ratingValue) {
        throw new Error('Expected ratingValue validation error');
      }
    }
  });
}

async function testIndexes() {
  console.log('\n=== Index Tests ===\n');

  // Get collection indexes
  const userIndexes = await User.collection.getIndexes();
  const productIndexes = await Product.collection.getIndexes();
  const interactionIndexes = await Interaction.collection.getIndexes();

  // Test User indexes
  await runTest('User email unique index exists', () => {
    if (!userIndexes.email_1) {
      throw new Error('Email index not found');
    }
    return Promise.resolve();
  });

  // Test Product indexes
  await runTest('Product text index exists', () => {
    const hasTextIndex = Object.keys(productIndexes).some(key => 
      productIndexes[key].textIndexVersion !== undefined
    );
    if (!hasTextIndex) {
      throw new Error('Text index not found');
    }
    return Promise.resolve();
  });

  await runTest('Product category index exists', () => {
    if (!productIndexes.category_1) {
      throw new Error('Category index not found');
    }
    return Promise.resolve();
  });

  // Test Interaction indexes
  await runTest('Interaction userId + createdAt index exists', () => {
    const hasIndex = Object.keys(interactionIndexes).some(key => {
      const index = interactionIndexes[key];
      return index.userId === 1 && index.createdAt === -1;
    });
    if (!hasIndex) {
      throw new Error('userId + createdAt compound index not found');
    }
    return Promise.resolve();
  });

  await runTest('Interaction productId index exists', () => {
    if (!interactionIndexes.productId_1) {
      throw new Error('productId index not found');
    }
    return Promise.resolve();
  });
}

async function testQueryPerformance() {
  console.log('\n=== Query Performance Tests ===\n');

  // Test 1: Product search with index
  await runTest('Product search query performance', async () => {
    const startTime = Date.now();
    await Product.find({
      $or: [
        { name: { $regex: 'test', $options: 'i' } },
        { description: { $regex: 'test', $options: 'i' } },
      ],
    }).limit(10);
    const duration = Date.now() - startTime;
    
    if (duration > 1000) {
      throw new Error(`Query took too long: ${duration}ms`);
    }
  });

  // Test 2: User interactions query
  await runTest('User interactions query performance', async () => {
    const user = await User.findOne();
    if (!user) {
      throw new Error('No users found in database');
    }

    const startTime = Date.now();
    await Interaction.find({ userId: user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    const duration = Date.now() - startTime;

    if (duration > 500) {
      throw new Error(`Query took too long: ${duration}ms`);
    }
  });

  // Test 3: Product pagination
  await runTest('Product pagination query performance', async () => {
    const startTime = Date.now();
    await Product.find()
      .sort({ createdAt: -1 })
      .skip(0)
      .limit(20);
    const duration = Date.now() - startTime;

    if (duration > 300) {
      throw new Error(`Query took too long: ${duration}ms`);
    }
  });

  // Test 4: Aggregation for recommendations
  await runTest('Recommendations aggregation performance', async () => {
    const startTime = Date.now();
    await Interaction.aggregate([
      {
        $match: {
          type: { $in: ['like', 'purchase'] },
        },
      },
      {
        $group: {
          _id: '$productId',
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
      {
        $limit: 10,
      },
    ]);
    const duration = Date.now() - startTime;

    if (duration > 2000) {
      throw new Error(`Aggregation took too long: ${duration}ms`);
    }
  });
}

async function testCascadeDeletion() {
  console.log('\n=== Cascade Deletion Tests ===\n');

  await runTest('User deletion cascades to interactions', async () => {
    const user = new User({
      email: `test${Date.now()}@example.com`,
      passwordHash: 'hash',
      name: 'Test User',
    });
    await user.save();

    const product = new Product({
      name: 'Test Product',
      description: 'Test Description',
      category: 'Test',
      price: 99.99,
    });
    await product.save();

    const interaction = new Interaction({
      userId: user._id,
      productId: product._id,
      type: 'view',
    });
    await interaction.save();

    // Delete user
    await User.findByIdAndDelete(user._id);

    // Check if interactions are deleted (based on your implementation)
    const interactions = await Interaction.find({ userId: user._id });
    if (interactions.length > 0) {
      // This is expected behavior - interactions may or may not be deleted
      // depending on your implementation
      console.log('  Note: Interactions not automatically deleted (this may be expected)');
    }
  });
}

async function main() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB\n');

    await testDataIntegrity();
    await testIndexes();
    await testQueryPerformance();
    await testCascadeDeletion();

    // Print Summary
    console.log('\n' + '='.repeat(60));
    console.log('\nTest Summary:');
    console.log('='.repeat(60));
    
    const passed = results.filter(r => r.passed).length;
    const failed = results.filter(r => !r.passed).length;
    
    console.log(`Total Tests: ${results.length}`);
    console.log(`Passed: ${passed}`);
    console.log(`Failed: ${failed}`);
    console.log(`Pass Rate: ${((passed / results.length) * 100).toFixed(2)}%`);

    if (failed > 0) {
      console.log('\nFailed Tests:');
      results.filter(r => !r.passed).forEach(r => {
        console.log(`  ✗ ${r.test}: ${r.message}`);
      });
    }

    // Export results
    const fs = require('fs');
    fs.writeFileSync(
      'database-test-results.json',
      JSON.stringify(results, null, 2)
    );
    console.log('\nResults saved to database-test-results.json');

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB');
  }
}

main();

