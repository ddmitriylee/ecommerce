import express, { Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { Interaction } from '../models/Interaction';
import { Product } from '../models/Product';

const router = express.Router();

// Create interaction
router.post('/', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = req.user!;
    const { productId, type, ratingValue } = req.body;

    if (!productId || !type) {
      res.status(400).json({ error: 'productId and type are required' });
      return;
    }

    // Validate product exists
    const product = await Product.findById(productId);
    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    // Validate type
    if (!['view', 'like', 'purchase', 'rating'].includes(type)) {
      res.status(400).json({ error: 'Invalid interaction type' });
      return;
    }

    // Validate ratingValue if type is rating
    if (type === 'rating' && (!ratingValue || ratingValue < 1 || ratingValue > 5)) {
      res.status(400).json({ error: 'ratingValue must be between 1 and 5 for rating type' });
      return;
    }

    const interaction = new Interaction({
      userId: user._id,
      productId,
      type,
      ratingValue: type === 'rating' ? ratingValue : undefined,
    });

    await interaction.save();
    res.json({ success: true, interaction });
  } catch (error) {
    console.error('Create interaction error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user interactions
router.get('/me', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = req.user!;
    const type = req.query.type as string | undefined;
    const limit = parseInt(req.query.limit as string) || 50;

    const query: any = { userId: user._id };
    if (type) {
      query.type = type;
    }

    const items = await Interaction.find(query)
      .populate('productId', 'name description category price imageUrl')
      .sort({ createdAt: -1 })
      .limit(limit);

    res.json({ items });
  } catch (error) {
    console.error('Get interactions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

