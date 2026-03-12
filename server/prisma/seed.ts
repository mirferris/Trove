import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const categoryTree = [
  {
    name: 'Food & Dining',
    slug: 'food-dining',
    icon: '🍽️',
    description: 'Restaurants, grocery, snacks, and beverages',
    children: [
      { name: 'Restaurants', slug: 'restaurants', icon: '🍴', description: 'Favourite dining spots' },
      { name: 'Grocery & Pantry', slug: 'grocery-pantry', icon: '🛒', description: 'Pantry staples and grocery finds' },
      { name: 'Snacks & Beverages', slug: 'snacks-beverages', icon: '🍿', description: 'Snacks, drinks, and treats' },
      { name: 'Coffee & Tea', slug: 'coffee-tea', icon: '☕', description: 'Coffees, teas, and hot drinks' },
    ],
  },
  {
    name: 'Home & Kitchen',
    slug: 'home-kitchen',
    icon: '🏠',
    description: 'Cookware, appliances, and kitchen essentials',
    children: [
      { name: 'Cookware & Bakeware', slug: 'cookware-bakeware', icon: '🍳', description: 'Pots, pans, and baking gear' },
      { name: 'Kitchen Appliances', slug: 'kitchen-appliances', icon: '🔌', description: 'Blenders, air fryers, and more' },
      { name: 'Kitchen Gadgets', slug: 'kitchen-gadgets', icon: '🥄', description: 'Small tools and accessories' },
      { name: 'Home Decor', slug: 'home-decor', icon: '🪴', description: 'Furniture, art, and decor' },
    ],
  },
  {
    name: 'Cleaning & Household',
    slug: 'cleaning-household',
    icon: '🧹',
    description: 'Cleaning products and household supplies',
    children: [
      { name: 'Cleaning Products', slug: 'cleaning-products', icon: '🧴', description: 'Surface cleaners and supplies' },
      { name: 'Laundry', slug: 'laundry', icon: '👕', description: 'Detergents, softeners, and laundry gear' },
      { name: 'Organization', slug: 'organization', icon: '📦', description: 'Storage and organization solutions' },
    ],
  },
  {
    name: 'Beauty & Personal Care',
    slug: 'beauty-personal-care',
    icon: '💄',
    description: 'Skincare, makeup, hair care, and more',
    children: [
      { name: 'Skincare', slug: 'skincare', icon: '✨', description: 'Moisturizers, serums, and treatments' },
      { name: 'Makeup', slug: 'makeup', icon: '💄', description: 'Foundation, lipstick, and cosmetics' },
      { name: 'Hair Care', slug: 'hair-care', icon: '💇', description: 'Shampoo, conditioner, and styling' },
      { name: 'Body Care', slug: 'body-care', icon: '🛁', description: 'Lotions, soaps, and body care' },
      { name: 'Fragrance', slug: 'fragrance', icon: '🌸', description: 'Perfumes and colognes' },
    ],
  },
  {
    name: 'Health & Wellness',
    slug: 'health-wellness',
    icon: '💪',
    description: 'Vitamins, fitness, and wellness products',
    children: [
      { name: 'Vitamins & Supplements', slug: 'vitamins-supplements', icon: '💊', description: 'Supplements and vitamins' },
      { name: 'Fitness Equipment', slug: 'fitness-equipment', icon: '🏋️', description: 'Gym gear and workout equipment' },
      { name: 'Health Devices', slug: 'health-devices', icon: '⌚', description: 'Wearables and health monitors' },
    ],
  },
  {
    name: 'Fashion & Style',
    slug: 'fashion-style',
    icon: '👗',
    description: 'Clothing, shoes, and accessories',
    children: [
      { name: 'Clothing', slug: 'clothing', icon: '👔', description: 'Tops, bottoms, and outerwear' },
      { name: 'Shoes', slug: 'shoes', icon: '👟', description: 'Sneakers, heels, and boots' },
      { name: 'Bags & Accessories', slug: 'bags-accessories', icon: '👜', description: 'Bags, wallets, and jewellery' },
    ],
  },
  {
    name: 'Technology',
    slug: 'technology',
    icon: '📱',
    description: 'Electronics, apps, and smart home',
    children: [
      { name: 'Electronics', slug: 'electronics', icon: '💻', description: 'Phones, laptops, and gadgets' },
      { name: 'Apps & Software', slug: 'apps-software', icon: '📲', description: 'Apps and digital tools' },
      { name: 'Smart Home', slug: 'smart-home', icon: '🏡', description: 'Smart speakers, lights, and more' },
    ],
  },
  {
    name: 'Books & Entertainment',
    slug: 'books-entertainment',
    icon: '📚',
    description: 'Books, movies, music, and games',
    children: [
      { name: 'Books', slug: 'books', icon: '📖', description: 'Fiction, non-fiction, and everything in between' },
      { name: 'Movies & TV', slug: 'movies-tv', icon: '🎬', description: 'Films and television series' },
      { name: 'Music', slug: 'music', icon: '🎵', description: 'Albums, artists, and playlists' },
      { name: 'Games', slug: 'games', icon: '🎮', description: 'Video games and board games' },
    ],
  },
  {
    name: 'Baby & Kids',
    slug: 'baby-kids',
    icon: '👶',
    description: 'Products for babies and children',
    children: [
      { name: 'Baby Products', slug: 'baby-products', icon: '🍼', description: 'Essentials for newborns and infants' },
      { name: 'Kids Toys', slug: 'kids-toys', icon: '🧸', description: 'Toys, games, and activities' },
      { name: 'Kids Clothing', slug: 'kids-clothing', icon: '🎽', description: 'Clothing and shoes for children' },
    ],
  },
  {
    name: 'Pets',
    slug: 'pets',
    icon: '🐾',
    description: 'Everything for your furry friends',
    children: [
      { name: 'Pet Food', slug: 'pet-food', icon: '🦴', description: 'Food and treats for pets' },
      { name: 'Pet Accessories', slug: 'pet-accessories', icon: '🎾', description: 'Toys, beds, and gear for pets' },
    ],
  },
  {
    name: 'Travel & Outdoors',
    slug: 'travel-outdoors',
    icon: '✈️',
    description: 'Travel gear, outdoor equipment, and destinations',
    children: [
      { name: 'Travel Gear', slug: 'travel-gear', icon: '🧳', description: 'Luggage, packing cubes, and travel essentials' },
      { name: 'Outdoor & Camping', slug: 'outdoor-camping', icon: '⛺', description: 'Camping, hiking, and outdoor gear' },
    ],
  },
];

async function main() {
  console.log('Seeding database...');

  // Create categories
  for (const cat of categoryTree) {
    const parent = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: {
        name: cat.name,
        slug: cat.slug,
        icon: cat.icon,
        description: cat.description,
      },
    });

    for (const child of cat.children || []) {
      await prisma.category.upsert({
        where: { slug: child.slug },
        update: {},
        create: {
          name: child.name,
          slug: child.slug,
          icon: child.icon,
          description: child.description,
          parentId: parent.id,
        },
      });
    }
  }

  console.log('Categories seeded.');

  // Create demo users
  const password = await bcrypt.hash('password123', 10);

  const alice = await prisma.user.upsert({
    where: { email: 'alice@example.com' },
    update: {},
    create: {
      username: 'alice',
      email: 'alice@example.com',
      password,
      displayName: 'Alice Chen',
      bio: 'Skincare enthusiast and home cook. Sharing my favourite finds.',
      avatarUrl: null,
    },
  });

  const bob = await prisma.user.upsert({
    where: { email: 'bob@example.com' },
    update: {},
    create: {
      username: 'bob',
      email: 'bob@example.com',
      password,
      displayName: 'Bob Martinez',
      bio: 'Tech geek and coffee addict. Always trying new things.',
      avatarUrl: null,
    },
  });

  const carol = await prisma.user.upsert({
    where: { email: 'carol@example.com' },
    update: {},
    create: {
      username: 'carol',
      email: 'carol@example.com',
      password,
      displayName: 'Carol Kim',
      bio: 'Wellness advocate and book lover. Clean beauty only.',
      avatarUrl: null,
    },
  });

  console.log('Demo users created.');

  // Get some category IDs for demo products
  const skincareCategory = await prisma.category.findUnique({ where: { slug: 'skincare' } });
  const coffeeCategory = await prisma.category.findUnique({ where: { slug: 'coffee-tea' } });
  const cleaningCategory = await prisma.category.findUnique({ where: { slug: 'cleaning-products' } });
  const booksCategory = await prisma.category.findUnique({ where: { slug: 'books' } });
  const electronicsCategory = await prisma.category.findUnique({ where: { slug: 'electronics' } });
  const cookwareCategory = await prisma.category.findUnique({ where: { slug: 'cookware-bakeware' } });

  if (!skincareCategory || !coffeeCategory || !cleaningCategory || !booksCategory || !electronicsCategory || !cookwareCategory) {
    throw new Error('Categories not found');
  }

  // Create some demo products and user associations
  const cerave = await prisma.product.create({
    data: {
      name: 'CeraVe Moisturizing Cream',
      brand: 'CeraVe',
      description: 'Daily face and body moisturizer for dry skin',
      imageUrl: 'https://images.unsplash.com/photo-1556229174-5e42a09b490e?w=400&h=400&fit=crop',
      categoryId: skincareCategory.id,
      source: 'manual',
    },
  });

  const aeropress = await prisma.product.create({
    data: {
      name: 'AeroPress Coffee Maker',
      brand: 'AeroPress',
      description: 'Makes incredibly smooth coffee in about a minute',
      imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&h=400&fit=crop',
      categoryId: coffeeCategory.id,
      source: 'manual',
    },
  });

  const methodCleaner = await prisma.product.create({
    data: {
      name: 'Method All-Purpose Cleaner',
      brand: 'Method',
      description: 'Plant-based all-purpose cleaning spray',
      imageUrl: 'https://images.unsplash.com/photo-1563453392212-326f5e854473?w=400&h=400&fit=crop',
      categoryId: cleaningCategory.id,
      source: 'manual',
    },
  });

  const atomicHabits = await prisma.product.create({
    data: {
      name: 'Atomic Habits',
      brand: 'James Clear',
      description: 'An Easy & Proven Way to Build Good Habits & Break Bad Ones',
      imageUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=400&fit=crop',
      categoryId: booksCategory.id,
      source: 'manual',
    },
  });

  const airpods = await prisma.product.create({
    data: {
      name: 'AirPods Pro (2nd Gen)',
      brand: 'Apple',
      description: 'Active Noise Cancellation, Transparency mode, Adaptive Audio',
      imageUrl: 'https://images.unsplash.com/photo-1606841837239-c5a1a4a07af7?w=400&h=400&fit=crop',
      categoryId: electronicsCategory.id,
      source: 'manual',
    },
  });

  const lodge = await prisma.product.create({
    data: {
      name: 'Lodge Cast Iron Skillet',
      brand: 'Lodge',
      description: '10.25" pre-seasoned cast iron skillet',
      imageUrl: 'https://images.unsplash.com/photo-1584990347449-39ea4f3dd285?w=400&h=400&fit=crop',
      categoryId: cookwareCategory.id,
      source: 'manual',
    },
  });

  // Add products to user profiles
  const aliceCerave = await prisma.userProduct.create({
    data: {
      userId: alice.id,
      productId: cerave.id,
      note: 'Use this every morning and night. My skin has never been better!',
      rating: 5,
    },
  });

  const aliceMethod = await prisma.userProduct.create({
    data: {
      userId: alice.id,
      productId: methodCleaner.id,
      note: 'Smells amazing and works so well on my countertops.',
      rating: 4,
    },
  });

  const aliceLodge = await prisma.userProduct.create({
    data: {
      userId: alice.id,
      productId: lodge.id,
      note: 'Worth every penny. Makes everything taste better.',
      rating: 5,
    },
  });

  const bobAeropress = await prisma.userProduct.create({
    data: {
      userId: bob.id,
      productId: aeropress.id,
      note: 'Changed my morning routine completely. Best coffee I\'ve ever made at home.',
      rating: 5,
    },
  });

  const bobAirpods = await prisma.userProduct.create({
    data: {
      userId: bob.id,
      productId: airpods.id,
      note: 'Noise cancellation is incredible for open offices.',
      rating: 5,
    },
  });

  const carolAtomicHabits = await prisma.userProduct.create({
    data: {
      userId: carol.id,
      productId: atomicHabits.id,
      note: 'Read it twice. Completely changed how I think about building habits.',
      rating: 5,
    },
  });

  const carolCerave = await prisma.userProduct.create({
    data: {
      userId: carol.id,
      productId: cerave.id,
      note: 'Dermatologist recommended and the price is unbeatable.',
      rating: 5,
    },
  });

  // Add follows
  await prisma.follow.createMany({
    data: [
      { followerId: alice.id, followingId: bob.id },
      { followerId: alice.id, followingId: carol.id },
      { followerId: bob.id, followingId: alice.id },
      { followerId: carol.id, followingId: alice.id },
      { followerId: carol.id, followingId: bob.id },
    ],
    skipDuplicates: true,
  });

  // Add likes
  await prisma.like.createMany({
    data: [
      { userId: bob.id, userProductId: aliceCerave.id },
      { userId: carol.id, userProductId: aliceCerave.id },
      { userId: alice.id, userProductId: bobAeropress.id },
      { userId: carol.id, userProductId: bobAeropress.id },
      { userId: alice.id, userProductId: carolAtomicHabits.id },
      { userId: bob.id, userProductId: carolAtomicHabits.id },
      { userId: carol.id, userProductId: aliceLodge.id },
      { userId: alice.id, userProductId: bobAirpods.id },
    ],
    skipDuplicates: true,
  });

  // Add comments
  await prisma.comment.create({
    data: {
      userId: bob.id,
      userProductId: aliceCerave.id,
      content: 'My dermatologist recommended this too! Do you use the tub or the pump?',
    },
  });

  await prisma.comment.create({
    data: {
      userId: carol.id,
      userProductId: aliceCerave.id,
      content: 'This is a staple in my routine. Love the ceramides!',
    },
  });

  await prisma.comment.create({
    data: {
      userId: alice.id,
      userProductId: bobAeropress.id,
      content: 'Been thinking about getting one! Is it easy to clean?',
    },
  });

  console.log('Demo data seeded!');
  console.log('\nDemo accounts:');
  console.log('  alice@example.com / password123');
  console.log('  bob@example.com / password123');
  console.log('  carol@example.com / password123');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
