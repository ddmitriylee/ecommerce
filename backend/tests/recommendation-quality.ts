/**
 * Recommendation Quality Testing Script
 * Calculates Precision, Recall, and F1-score for recommendations
 * 
 * Run with: ts-node tests/recommendation-quality.ts
 * 
 * This script:
 * 1. Splits user interactions into training (80%) and test (20%) sets
 * 2. Generates recommendations based on training set
 * 3. Evaluates recommendations against test set
 * 4. Calculates Precision@K, Recall@K, and F1-score@K
 */

import mongoose from 'mongoose';
import { User } from '../src/models/User';
import { Product } from '../src/models/Product';
import { Interaction } from '../src/models/Interaction';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce';

interface RecommendationMetrics {
  userId: string;
  precisionAt5: number;
  recallAt5: number;
  f1ScoreAt5: number;
  precisionAt10: number;
  recallAt10: number;
  f1ScoreAt10: number;
  precisionAt20: number;
  recallAt20: number;
  f1ScoreAt20: number;
  numRecommendations: number;
  numRelevantItems: number;
}

interface AggregatedMetrics {
  avgPrecisionAt5: number;
  avgRecallAt5: number;
  avgF1ScoreAt5: number;
  avgPrecisionAt10: number;
  avgRecallAt10: number;
  avgF1ScoreAt10: number;
  avgPrecisionAt20: number;
  avgRecallAt20: number;
  avgF1ScoreAt20: number;
  totalUsers: number;
  usersWithRecommendations: number;
  usersWithRelevantItems: number;
}

// Helper function to calculate cosine similarity (same as in recommendations route)
function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length) return 0;
  
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

// Generate recommendations for a user based on training interactions
async function generateRecommendations(
  userId: string,
  trainingInteractions: any[],
  allTrainingInteractions: any[],
  limit: number = 20
): Promise<string[]> {
  // Get user's training interactions
  const userInteractions = trainingInteractions.filter(i => i.userId.toString() === userId);

  if (userInteractions.length === 0) {
    // Cold start - return popular products
    const popularProducts = await Interaction.aggregate([
      {
        $match: {
          type: { $in: ['like', 'purchase'] },
          userId: { $in: trainingInteractions.map(i => i.userId) },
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
        $limit: limit,
      },
    ]);

    return popularProducts.map(p => p._id.toString());
  }

  // Build user-item matrix
  const userItemMap = new Map<string, Map<string, number>>();
  const allProductIds = new Set<string>();

  for (const interaction of allTrainingInteractions) {
    const uid = interaction.userId.toString();
    const productId = interaction.productId.toString();
    allProductIds.add(productId);

    if (!userItemMap.has(uid)) {
      userItemMap.set(uid, new Map());
    }

    const userProducts = userItemMap.get(uid)!;
    let weight = 1;
    if (interaction.type === 'purchase') weight = 3;
    else if (interaction.type === 'like') weight = 2;
    else if (interaction.type === 'rating' && interaction.ratingValue) {
      weight = interaction.ratingValue;
    }

    userProducts.set(productId, (userProducts.get(productId) || 0) + weight);
  }

  // Get current user's product preferences
  const currentUserProducts = new Map<string, number>();
  for (const interaction of userInteractions) {
    const productId = interaction.productId.toString();
    let weight = 1;
    if (interaction.type === 'purchase') weight = 3;
    else if (interaction.type === 'like') weight = 2;
    else if (interaction.type === 'rating' && interaction.ratingValue) {
      weight = interaction.ratingValue;
    }
    currentUserProducts.set(productId, (currentUserProducts.get(productId) || 0) + weight);
  }

  // Find similar users
  const currentUserVector: number[] = [];
  const productIdsArray = Array.from(allProductIds);
  
  for (const productId of productIdsArray) {
    currentUserVector.push(currentUserProducts.get(productId) || 0);
  }

  const userSimilarities = new Map<string, number>();

  for (const [otherUserId, otherUserProducts] of userItemMap.entries()) {
    if (otherUserId === userId) continue;

    const otherUserVector: number[] = [];
    for (const productId of productIdsArray) {
      otherUserVector.push(otherUserProducts.get(productId) || 0);
    }

    const similarity = cosineSimilarity(currentUserVector, otherUserVector);
    if (similarity > 0) {
      userSimilarities.set(otherUserId, similarity);
    }
  }

  // Get top similar users
  const sortedSimilarUsers = Array.from(userSimilarities.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20);

  // Calculate recommendation scores
  const productScores = new Map<string, number>();

  for (const [similarUserId, similarity] of sortedSimilarUsers) {
    const similarUserProducts = userItemMap.get(similarUserId)!;
    
    for (const [productId, weight] of similarUserProducts.entries()) {
      if (currentUserProducts.has(productId)) continue;

      const score = similarity * weight;
      productScores.set(
        productId,
        (productScores.get(productId) || 0) + score
      );
    }
  }

  // Get top recommended products
  const sortedRecommendations = Array.from(productScores.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);

  if (sortedRecommendations.length === 0) {
    // Fallback to popular products
    const popularProducts = await Interaction.aggregate([
      {
        $match: {
          type: { $in: ['like', 'purchase'] },
          userId: { $in: trainingInteractions.map(i => i.userId) },
          productId: { $nin: userInteractions.map(i => i.productId) },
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
        $limit: limit,
      },
    ]);

    return popularProducts.map(p => p._id.toString());
  }

  return sortedRecommendations.map(([productId]) => productId);
}

// Calculate metrics for a user
function calculateMetrics(
  recommendations: string[],
  relevantItems: string[],
  k: number
): { precision: number; recall: number; f1Score: number } {
  const topKRecommendations = recommendations.slice(0, k);
  const relevantRecommended = topKRecommendations.filter(rec => 
    relevantItems.includes(rec)
  ).length;

  const precision = topKRecommendations.length > 0 
    ? relevantRecommended / topKRecommendations.length 
    : 0;
  
  const recall = relevantItems.length > 0 
    ? relevantRecommended / relevantItems.length 
    : 0;
  
  const f1Score = precision + recall > 0 
    ? (2 * precision * recall) / (precision + recall) 
    : 0;

  return { precision, recall, f1Score };
}

async function evaluateRecommendations() {
  console.log('Starting Recommendation Quality Evaluation...\n');

  // Get all interactions
  const allInteractions = await Interaction.find({
    type: { $in: ['like', 'purchase', 'rating'] },
  }).lean();

  console.log(`Total interactions: ${allInteractions.length}`);

  // Split by user and then by time (80/20 split)
  const userInteractions = new Map<string, any[]>();
  
  for (const interaction of allInteractions) {
    const userId = interaction.userId.toString();
    if (!userInteractions.has(userId)) {
      userInteractions.set(userId, []);
    }
    userInteractions.get(userId)!.push(interaction);
  }

  // Sort interactions by createdAt for each user
  for (const [userId, interactions] of userInteractions.entries()) {
    interactions.sort((a, b) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
  }

  // Split into training and test sets (80/20)
  const trainingInteractions: any[] = [];
  const testInteractions: any[] = [];
  const testUserInteractions = new Map<string, any[]>();

  for (const [userId, interactions] of userInteractions.entries()) {
    const splitIndex = Math.floor(interactions.length * 0.8);
    const training = interactions.slice(0, splitIndex);
    const test = interactions.slice(splitIndex);

    trainingInteractions.push(...training);
    testInteractions.push(...test);

    if (test.length > 0) {
      testUserInteractions.set(userId, test);
    }
  }

  console.log(`Training interactions: ${trainingInteractions.length}`);
  console.log(`Test interactions: ${testInteractions.length}`);
  console.log(`Users in test set: ${testUserInteractions.size}\n`);

  // Get relevant items for each user (products they interacted with in test set)
  const userRelevantItems = new Map<string, Set<string>>();
  for (const [userId, interactions] of testUserInteractions.entries()) {
    const relevant = new Set(interactions.map(i => i.productId.toString()));
    userRelevantItems.set(userId, relevant);
  }

  // Generate recommendations and calculate metrics for each user
  const metrics: RecommendationMetrics[] = [];
  let processed = 0;

  console.log('Generating recommendations and calculating metrics...\n');

  for (const userId of testUserInteractions.keys()) {
    processed++;
    if (processed % 10 === 0) {
      console.log(`Processed ${processed}/${testUserInteractions.size} users...`);
    }

    const recommendations = await generateRecommendations(
      userId,
      trainingInteractions.filter(i => i.userId.toString() === userId),
      trainingInteractions,
      20
    );

    const relevantItems = Array.from(userRelevantItems.get(userId) || []);

    const metrics5 = calculateMetrics(recommendations, relevantItems, 5);
    const metrics10 = calculateMetrics(recommendations, relevantItems, 10);
    const metrics20 = calculateMetrics(recommendations, relevantItems, 20);

    metrics.push({
      userId,
      precisionAt5: metrics5.precision,
      recallAt5: metrics5.recall,
      f1ScoreAt5: metrics5.f1Score,
      precisionAt10: metrics10.precision,
      recallAt10: metrics10.recall,
      f1ScoreAt10: metrics10.f1Score,
      precisionAt20: metrics20.precision,
      recallAt20: metrics20.recall,
      f1ScoreAt20: metrics20.f1Score,
      numRecommendations: recommendations.length,
      numRelevantItems: relevantItems.length,
    });
  }

  // Calculate aggregated metrics
  const aggregated: AggregatedMetrics = {
    avgPrecisionAt5: metrics.reduce((sum, m) => sum + m.precisionAt5, 0) / metrics.length,
    avgRecallAt5: metrics.reduce((sum, m) => sum + m.recallAt5, 0) / metrics.length,
    avgF1ScoreAt5: metrics.reduce((sum, m) => sum + m.f1ScoreAt5, 0) / metrics.length,
    avgPrecisionAt10: metrics.reduce((sum, m) => sum + m.precisionAt10, 0) / metrics.length,
    avgRecallAt10: metrics.reduce((sum, m) => sum + m.recallAt10, 0) / metrics.length,
    avgF1ScoreAt10: metrics.reduce((sum, m) => sum + m.f1ScoreAt10, 0) / metrics.length,
    avgPrecisionAt20: metrics.reduce((sum, m) => sum + m.precisionAt20, 0) / metrics.length,
    avgRecallAt20: metrics.reduce((sum, m) => sum + m.recallAt20, 0) / metrics.length,
    avgF1ScoreAt20: metrics.reduce((sum, m) => sum + m.f1ScoreAt20, 0) / metrics.length,
    totalUsers: metrics.length,
    usersWithRecommendations: metrics.filter(m => m.numRecommendations > 0).length,
    usersWithRelevantItems: metrics.filter(m => m.numRelevantItems > 0).length,
  };

  // Print results
  console.log('\n' + '='.repeat(60));
  console.log('Recommendation Quality Metrics');
  console.log('='.repeat(60));
  console.log(`\nTotal Users Evaluated: ${aggregated.totalUsers}`);
  console.log(`Users with Recommendations: ${aggregated.usersWithRecommendations}`);
  console.log(`Users with Relevant Items: ${aggregated.usersWithRelevantItems}`);

  console.log('\n--- Precision@K ---');
  console.log(`Precision@5:  ${(aggregated.avgPrecisionAt5 * 100).toFixed(2)}%`);
  console.log(`Precision@10: ${(aggregated.avgPrecisionAt10 * 100).toFixed(2)}%`);
  console.log(`Precision@20: ${(aggregated.avgPrecisionAt20 * 100).toFixed(2)}%`);

  console.log('\n--- Recall@K ---');
  console.log(`Recall@5:  ${(aggregated.avgRecallAt5 * 100).toFixed(2)}%`);
  console.log(`Recall@10: ${(aggregated.avgRecallAt10 * 100).toFixed(2)}%`);
  console.log(`Recall@20: ${(aggregated.avgRecallAt20 * 100).toFixed(2)}%`);

  console.log('\n--- F1-Score@K ---');
  console.log(`F1-Score@5:  ${(aggregated.avgF1ScoreAt5 * 100).toFixed(2)}%`);
  console.log(`F1-Score@10: ${(aggregated.avgF1ScoreAt10 * 100).toFixed(2)}%`);
  console.log(`F1-Score@20: ${(aggregated.avgF1ScoreAt20 * 100).toFixed(2)}%`);

  // Save detailed results
  const fs = require('fs');
  fs.writeFileSync(
    'recommendation-quality-results.json',
    JSON.stringify({ aggregated, individual: metrics }, null, 2)
  );
  console.log('\nDetailed results saved to recommendation-quality-results.json');
}

async function main() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB\n');

    await evaluateRecommendations();

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB');
  }
}

main();

