import express, { Request, Response } from 'express';
import { Product } from '../models/Product';

const router = express.Router();

// Search products
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const q = req.query.q as string;
    const category = req.query.category as string;

    if (!q) {
      res.status(400).json({ error: 'Search query (q) is required' });
      return;
    }

    const query: any = {
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } },
      ],
    };

    if (category) {
      query.category = category;
    }

    const items = await Product.find(query).limit(50);

    res.json({ items });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

