import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { optionalAuthenticate, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Trending products across the platform (last 30 days)
router.get('/trending', optionalAuthenticate, async (req: AuthRequest, res) => {
  try {
    const categorySlug = req.query.category as string | undefined;
    const limit = parseInt(String(req.query.limit || '20'));

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const where: Record<string, unknown> = {
      createdAt: { gte: thirtyDaysAgo },
    };

    if (categorySlug) {
      where['product'] = {
        category: {
          OR: [
            { slug: categorySlug },
            { parent: { slug: categorySlug } },
          ],
        },
      };
    }

    // Group by product, count adds and likes
    const trending = await prisma.product.findMany({
      where: {
        ...(categorySlug
          ? {
              category: {
                OR: [
                  { slug: categorySlug },
                  { parent: { slug: categorySlug } },
                ],
              },
            }
          : {}),
        userProducts: {
          some: { createdAt: { gte: thirtyDaysAgo } },
        },
      },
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
          where: { createdAt: { gte: thirtyDaysAgo } },
          take: 5,
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: [{ userProducts: { _count: 'desc' } }],
      take: limit,
    });

    res.json(trending);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Suggested users to follow (not already following, ordered by followers)
router.get('/users', optionalAuthenticate, async (req: AuthRequest, res) => {
  try {
    const exclude: string[] = req.userId ? [req.userId] : [];

    if (req.userId) {
      const following = await prisma.follow.findMany({
        where: { followerId: req.userId },
        select: { followingId: true },
      });
      exclude.push(...following.map((f) => f.followingId));
    }

    const users = await prisma.user.findMany({
      where: { id: { notIn: exclude } },
      select: {
        id: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        bio: true,
        _count: { select: { followers: true, userProducts: true } },
      },
      orderBy: { followers: { _count: 'desc' } },
      take: 10,
    });

    res.json(users);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

// Category stats
router.get('/categories', async (_req, res) => {
  try {
    const categories = await prisma.category.findMany({
      where: { parentId: null },
      include: {
        children: {
          include: { _count: { select: { products: true } } },
        },
        _count: { select: { products: true } },
      },
      orderBy: { name: 'asc' },
    });
    res.json(categories);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

export { router as discoverRouter };
