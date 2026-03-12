import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { authenticate, AuthRequest } from '../middleware/auth';
import { searchExternalProducts } from '../services/productSearch';

const router = Router();
const prisma = new PrismaClient();

// Search products (our DB + external APIs)
router.get('/search', async (req, res) => {
  try {
    const q = String(req.query.q || '');
    const categorySlug = req.query.category as string | undefined;

    if (!q.trim()) return res.json([]);

    // Search our own products DB
    const dbProducts = await prisma.product.findMany({
      where: {
        OR: [
          { name: { contains: q } },
          { brand: { contains: q } },
        ],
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
      },
      include: {
        category: { include: { parent: true } },
        _count: { select: { userProducts: true } },
      },
      take: 10,
    });

    // Search external APIs in parallel
    const externalResults = await searchExternalProducts(q, categorySlug);

    // Deduplicate external results against our DB
    const dbExternalIds = new Set(dbProducts.map((p) => p.externalId).filter(Boolean));
    const filteredExternal = externalResults.filter(
      (ep) => !dbExternalIds.has(ep.externalId),
    );

    res.json({
      db: dbProducts,
      external: filteredExternal,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Add a product to the current user's profile
router.post('/me', authenticate, async (req: AuthRequest, res) => {
  try {
    const schema = z.object({
      // If adding an existing product from our DB
      productId: z.string().optional(),
      // If adding from external API or manual
      name: z.string().min(1).max(200).optional(),
      brand: z.string().max(100).optional(),
      description: z.string().max(500).optional(),
      imageUrl: z.string().min(1).optional().or(z.literal('')),
      externalId: z.string().optional(),
      source: z.string().optional(),
      productUrl: z.string().url().optional().or(z.literal('')),
      categoryId: z.string().optional(),
      // User's personal note and rating
      note: z.string().max(500).optional(),
      rating: z.number().int().min(1).max(5).optional(),
    });

    const data = schema.parse(req.body);

    let productId = data.productId;

    if (!productId) {
      // Create or find the product
      if (!data.name || !data.categoryId) {
        return res.status(400).json({ error: 'Product name and category are required' });
      }

      // Check if product with same external ID already exists
      if (data.externalId) {
        const existing = await prisma.product.findFirst({
          where: { externalId: data.externalId },
        });
        if (existing) {
          productId = existing.id;
        }
      }

      if (!productId) {
        const product = await prisma.product.create({
          data: {
            name: data.name,
            brand: data.brand || null,
            description: data.description || null,
            imageUrl: data.imageUrl || null,
            externalId: data.externalId || null,
            source: data.source || 'manual',
            productUrl: data.productUrl || null,
            categoryId: data.categoryId,
          },
        });
        productId = product.id;
      }
    }

    // Check if user already has this product
    const existing = await prisma.userProduct.findUnique({
      where: { userId_productId: { userId: req.userId!, productId } },
    });

    if (existing) {
      return res.status(400).json({ error: 'You already have this product in your collection' });
    }

    const userProduct = await prisma.userProduct.create({
      data: {
        userId: req.userId!,
        productId,
        note: data.note || null,
        rating: data.rating || null,
      },
      include: {
        product: { include: { category: { include: { parent: true } } } },
        _count: { select: { likes: true, comments: true } },
      },
    });

    res.status(201).json(userProduct);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors[0].message });
    }
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update a user product (note, rating, and optionally product details)
router.put('/me/:userProductId', authenticate, async (req: AuthRequest, res) => {
  try {
    const schema = z.object({
      note: z.string().max(500).optional(),
      rating: z.number().int().min(1).max(5).optional().nullable(),
      name: z.string().min(1).max(200).optional(),
      brand: z.string().max(100).optional().nullable(),
      description: z.string().max(500).optional().nullable(),
      imageUrl: z.string().min(1).optional().nullable(),
      productUrl: z.string().url().optional().nullable().or(z.literal('')),
    });

    const data = schema.parse(req.body);
    const { userProductId } = req.params;

    const userProduct = await prisma.userProduct.findFirst({
      where: { id: userProductId, userId: req.userId! },
      include: { product: true },
    });

    if (!userProduct) return res.status(404).json({ error: 'Product not found' });

    // Update product details if any product fields were provided
    const productFields: Record<string, unknown> = {};
    if (data.name !== undefined) productFields.name = data.name;
    if (data.brand !== undefined) productFields.brand = data.brand || null;
    if (data.description !== undefined) productFields.description = data.description || null;
    if (data.imageUrl !== undefined) productFields.imageUrl = data.imageUrl || null;
    if (data.productUrl !== undefined) productFields.productUrl = data.productUrl || null;

    if (Object.keys(productFields).length > 0) {
      await prisma.product.update({
        where: { id: userProduct.productId },
        data: productFields,
      });
    }

    // Update userProduct fields (note, rating)
    const userProductFields: Record<string, unknown> = {};
    if (data.note !== undefined) userProductFields.note = data.note;
    if (data.rating !== undefined) userProductFields.rating = data.rating;

    const updated = await prisma.userProduct.update({
      where: { id: userProductId },
      data: userProductFields,
      include: {
        product: { include: { category: { include: { parent: true } } } },
        _count: { select: { likes: true, comments: true } },
      },
    });

    res.json(updated);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors[0].message });
    }
    res.status(500).json({ error: 'Server error' });
  }
});

// Remove a product from current user's profile
router.delete('/me/:userProductId', authenticate, async (req: AuthRequest, res) => {
  try {
    const { userProductId } = req.params;

    const userProduct = await prisma.userProduct.findFirst({
      where: { id: userProductId, userId: req.userId! },
    });

    if (!userProduct) return res.status(404).json({ error: 'Product not found' });

    await prisma.userProduct.delete({ where: { id: userProductId } });
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

// Toggle like on a user product
router.post('/:userProductId/like', authenticate, async (req: AuthRequest, res) => {
  try {
    const { userProductId } = req.params;

    const existing = await prisma.like.findUnique({
      where: { userId_userProductId: { userId: req.userId!, userProductId } },
    });

    if (existing) {
      await prisma.like.delete({ where: { id: existing.id } });
      const count = await prisma.like.count({ where: { userProductId } });
      return res.json({ liked: false, count });
    }

    await prisma.like.create({ data: { userId: req.userId!, userProductId } });
    const count = await prisma.like.count({ where: { userProductId } });
    res.json({ liked: true, count });
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get comments for a user product
router.get('/:userProductId/comments', async (req, res) => {
  try {
    const { userProductId } = req.params;

    const comments = await prisma.comment.findMany({
      where: { userProductId, parentId: null },
      include: {
        user: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
        replies: {
          include: {
            user: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    res.json(comments);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

// Add a comment to a user product
router.post('/:userProductId/comments', authenticate, async (req: AuthRequest, res) => {
  try {
    const schema = z.object({
      content: z.string().min(1, 'Comment cannot be empty').max(500),
      parentId: z.string().optional(),
    });

    const { userProductId } = req.params;
    const data = schema.parse(req.body);

    const comment = await prisma.comment.create({
      data: {
        userId: req.userId!,
        userProductId,
        content: data.content,
        parentId: data.parentId || null,
      },
      include: {
        user: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
        replies: {
          include: {
            user: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
          },
        },
      },
    });

    res.status(201).json(comment);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors[0].message });
    }
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete a comment
router.delete('/comments/:commentId', authenticate, async (req: AuthRequest, res) => {
  try {
    const { commentId } = req.params;

    const comment = await prisma.comment.findFirst({
      where: { id: commentId, userId: req.userId! },
    });

    if (!comment) return res.status(404).json({ error: 'Comment not found' });

    await prisma.comment.delete({ where: { id: commentId } });
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

export { router as productsRouter };
