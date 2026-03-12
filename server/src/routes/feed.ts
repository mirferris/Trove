import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Get activity feed for current user (people they follow)
router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const page = parseInt(String(req.query.page || '1'));
    const limit = 20;
    const skip = (page - 1) * limit;

    // Get IDs of users the current user follows
    const following = await prisma.follow.findMany({
      where: { followerId: req.userId! },
      select: { followingId: true },
    });

    const followingIds = following.map((f) => f.followingId);

    if (followingIds.length === 0) {
      return res.json({ items: [], total: 0, page: 1, pages: 0 });
    }

    const total = await prisma.userProduct.count({
      where: { userId: { in: followingIds } },
    });

    const feedItems = await prisma.userProduct.findMany({
      where: { userId: { in: followingIds } },
      include: {
        user: {
          select: { id: true, username: true, displayName: true, avatarUrl: true },
        },
        product: {
          include: { category: { include: { parent: true } } },
        },
        _count: { select: { likes: true, comments: true } },
        likes: { where: { userId: req.userId! } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    });

    const result = feedItems.map((item) => ({
      ...item,
      likedByMe: item.likes.length > 0,
      likes: undefined,
    }));

    res.json({ items: result, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

export { router as feedRouter };
