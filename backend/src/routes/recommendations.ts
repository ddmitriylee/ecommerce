import express, { Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { Interaction } from '../models/Interaction';
import { Product } from '../models/Product';
import mongoose from 'mongoose';

const router = express.Router();

// Helper function to calculate cosine similarity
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

// User-based collaborative filtering
router.get('/me', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = req.user!;
    const limit = parseInt(req.query.limit as string) || 10;

    // Get all interactions (likes and purchases are weighted more than views)
    const allInteractions = await Interaction.find({
      type: { $in: ['like', 'purchase', 'rating'] },
    }).lean();

    // Get current user's interactions
    const userInteractions = await Interaction.find({
      userId: user._id,
      type: { $in: ['like', 'purchase', 'rating'] },
    }).lean();

    // If user has no interactions, return popular products
    if (userInteractions.length === 0) {
      const popularProducts = await Interaction.aggregate([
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
          $limit: limit,
        },
      ]);

      const productIds = popularProducts.map((p) => p._id);
      const products = await Product.find({ _id: { $in: productIds } });

      res.json({
        userId: user._id.toString(),
        recommendations: products.map((product) => ({
          product,
          score: 0.5, // Default score for popular items
        })),
      });
      return;
    }

    // Build user-item matrix
    const userItemMap = new Map<string, Map<string, number>>();
    const allProductIds = new Set<string>();

    // Process all interactions
    for (const interaction of allInteractions) {
      const userId = interaction.userId.toString();
      const productId = interaction.productId.toString();
      allProductIds.add(productId);

      if (!userItemMap.has(userId)) {
        userItemMap.set(userId, new Map());
      }

      const userProducts = userItemMap.get(userId)!;
      // Weight: purchase=3, like=2, rating=ratingValue
      let weight = 1;
      if (interaction.type === 'purchase') weight = 3;
      else if (interaction.type === 'like') weight = 2;
      else if (interaction.type === 'rating' && interaction.ratingValue) {
        weight = interaction.ratingValue;
      }

      // Accumulate weights (if user interacted with same product multiple times)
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

    // Find similar users using cosine similarity
    const currentUserVector: number[] = [];
    const productIdsArray = Array.from(allProductIds);
    
    for (const productId of productIdsArray) {
      currentUserVector.push(currentUserProducts.get(productId) || 0);
    }

    const userSimilarities = new Map<string, number>();

    for (const [otherUserId, otherUserProducts] of userItemMap.entries()) {
      if (otherUserId === user._id.toString()) continue;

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
      .slice(0, 20); // Top 20 similar users

    // Calculate recommendation scores
    const productScores = new Map<string, number>();

    for (const [similarUserId, similarity] of sortedSimilarUsers) {
      const similarUserProducts = userItemMap.get(similarUserId)!;
      
      for (const [productId, weight] of similarUserProducts.entries()) {
        // Skip products user already interacted with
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
            productId: { $nin: userInteractions.map((i) => i.productId) },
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

      const productIds = popularProducts.map((p) => p._id);
      const products = await Product.find({ _id: { $in: productIds } });

      res.json({
        userId: user._id.toString(),
        recommendations: products.map((product) => ({
          product,
          score: 0.5,
        })),
      });
      return;
    }

    const recommendedProductIds = sortedRecommendations.map(([productId]) => 
      new mongoose.Types.ObjectId(productId)
    );
    const products = await Product.find({
      _id: { $in: recommendedProductIds },
    });

    // Create a map for quick lookup
    const productMap = new Map(
      products.map((p) => [p._id.toString(), p])
    );

    // Build response maintaining order
    const recommendations = sortedRecommendations
      .map(([productId, score]) => ({
        product: productMap.get(productId),
        score: Math.round(score * 100) / 100, // Round to 2 decimal places
      }))
      .filter((rec) => rec.product !== undefined);

    res.json({
      userId: user._id.toString(),
      recommendations,
    });
  } catch (error) {
    console.error('Recommendations error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

