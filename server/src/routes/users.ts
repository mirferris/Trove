import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, optionalAuthenticate, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Search users
router.get('/search', async (req, res) => {
  try {
    const q = String(req.query.q || '');
    if (!q.trim()) return res.json([]);

    const users = await prisma.user.findMany({
      where: {
        OR: [
          { username: { contains: q } },
          { displayName: { contains: q } },
        ],
      },
      select: {
        id: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        bio: true,
        _count: { select: { followers: true, userProducts: true } },
      },
      take: 20,
    });
    res.json(users);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user profile
router.get('/:username', optionalAuthenticate, async (req: AuthRequest, res) => {
  try {
    const { username } = req.params;

    const user = await prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        displayName: true,
        bio: true,
        avatarUrl: true,
        createdAt: true,
        _count: {
          select: {
            followers: true,
            following: true,
            userProducts: true,
          },
        },
      },
    });

    if (!user) return res.status(404).json({ error: 'User not found' });

    let isFollowing = false;
    if (req.userId && req.userId !== user.id) {
      const follow = await prisma.follow.findUnique({
        where: { followerId_followingId: { followerId: req.userId, followingId: user.id } },
      });
      isFollowing = !!follow;
    }

    res.json({ ...user, isFollowing });
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user's products (optionally filtered by category)
router.get('/:username/products', optionalAuthenticate, async (req: AuthRequest, res) => {
  try {
    const { username } = req.params;
    const categorySlug = req.query.category as string | undefined;
    const page = parseInt(String(req.query.page || '1'));
    const limit = 20;
    const skip = (page - 1) * limit;

    const user = await prisma.user.findUnique({ where: { username }, select: { id: true } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const where: Record<string, unknown> = { userId: user.id };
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

    const userProducts = await prisma.userProduct.findMany({
      where,
      include: {
        product: {
          include: { category: { include: { parent: true } } },
        },
        _count: { select: { likes: true, comments: true } },
        likes: req.userId ? { where: { userId: req.userId } } : false,
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    });

    const total = await prisma.userProduct.count({ where });

    const result = userProducts.map((up) => ({
      ...up,
      likedByMe: req.userId ? up.likes.length > 0 : false,
      likes: undefined,
    }));

    res.json({ items: result, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user's followers
router.get('/:username/followers', async (req, res) => {
  try {
    const { username } = req.params;
    const user = await prisma.user.findUnique({ where: { username }, select: { id: true } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const follows = await prisma.follow.findMany({
      where: { followingId: user.id },
      include: {
        follower: {
          select: {
            id: true, username: true, displayName: true, avatarUrl: true,
            _count: { select: { followers: true, userProducts: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(follows.map((f) => f.follower));
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get users this user is following
router.get('/:username/following', async (req, res) => {
  try {
    const { username } = req.params;
    const user = await prisma.user.findUnique({ where: { username }, select: { id: true } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const follows = await prisma.follow.findMany({
      where: { followerId: user.id },
      include: {
        following: {
          select: {
            id: true, username: true, displayName: true, avatarUrl: true,
            _count: { select: { followers: true, userProducts: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(follows.map((f) => f.following));
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

// Follow a user
router.post('/:username/follow', authenticate, async (req: AuthRequest, res) => {
  try {
    const { username } = req.params;
    const target = await prisma.user.findUnique({ where: { username }, select: { id: true } });
    if (!target) return res.status(404).json({ error: 'User not found' });
    if (target.id === req.userId) return res.status(400).json({ error: 'Cannot follow yourself' });

    await prisma.follow.upsert({
      where: { followerId_followingId: { followerId: req.userId!, followingId: target.id } },
      update: {},
      create: { followerId: req.userId!, followingId: target.id },
    });

    res.json({ following: true });
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

// Unfollow a user
router.delete('/:username/follow', authenticate, async (req: AuthRequest, res) => {
  try {
    const { username } = req.params;
    const target = await prisma.user.findUnique({ where: { username }, select: { id: true } });
    if (!target) return res.status(404).json({ error: 'User not found' });

    await prisma.follow.deleteMany({
      where: { followerId: req.userId!, followingId: target.id },
    });

    res.json({ following: false });
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

export { router as usersRouter };
