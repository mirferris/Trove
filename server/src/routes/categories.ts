import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { optionalAuthenticate, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Get all categories (tree structure)
router.get('/', async (_req, res) => {
  try {
    const parents = await prisma.category.findMany({
      where: { parentId: null },
      include: {
        children: {
          orderBy: { name: 'asc' },
        },
        _count: { select: { products: true } },
      },
      orderBy: { name: 'asc' },
    });
    res.json(parents);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get trending products for a category
router.get('/:slug/trending', optionalAuthenticate, async (req: AuthRequest, res) => {
  try {
    const { slug } = req.params;
    const page = parseInt(String(req.query.page || '1'));
    const limit = 20;
    const skip = (page - 1) * limit;

    const category = await prisma.category.findUnique({
      where: { slug },
      include: { children: true },
    });

    if (!category) return res.status(404).json({ error: 'Category not found' });

    // Include this category and all its children
    const categoryIds = [category.id, ...category.children.map((c) => c.id)];

    // Get products sorted by number of users who have them + like count
    const products = await prisma.product.findMany({
      where: { categoryId: { in: categoryIds } },
      include: {
        category: { include: { parent: true } },
        _count: { select: { userProducts: true } },
        userProducts: {
          include: {
            user: {
              select: { id: true, username: true, displayName: true, avatarUrl: true },
            },
            _count: { select: { likes: true } },
            ...(req.userId ? { likes: { where: { userId: req.userId } } } : {}),
          },
          take: 3,
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: [{ userProducts: { _count: 'desc' } }],
      skip,
      take: limit,
    });

    const total = await prisma.product.count({
      where: { categoryId: { in: categoryIds } },
    });

    res.json({ category, items: products, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

export { router as categoriesRouter };
