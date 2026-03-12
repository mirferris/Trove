export interface User {
  id: string;
  username: string;
  email?: string;
  displayName: string;
  bio?: string | null;
  avatarUrl?: string | null;
  createdAt: string;
  isFollowing?: boolean;
  _count?: {
    followers: number;
    following: number;
    userProducts: number;
  };
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon?: string | null;
  description?: string | null;
  parentId?: string | null;
  parent?: Category | null;
  children?: Category[];
  _count?: { products: number };
}

export interface Product {
  id: string;
  name: string;
  brand?: string | null;
  description?: string | null;
  imageUrl?: string | null;
  externalId?: string | null;
  source?: string | null;
  productUrl?: string | null;
  categoryId: string;
  category: Category;
  createdAt: string;
  _count?: { userProducts: number };
}

export interface UserProduct {
  id: string;
  userId: string;
  productId: string;
  note?: string | null;
  rating?: number | null;
  createdAt: string;
  product: Product;
  user?: User;
  likedByMe?: boolean;
  _count?: { likes: number; comments: number };
}

export interface Comment {
  id: string;
  userId: string;
  userProductId: string;
  content: string;
  parentId?: string | null;
  createdAt: string;
  user: Pick<User, 'id' | 'username' | 'displayName' | 'avatarUrl'>;
  replies?: Comment[];
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
}

export interface ExternalProduct {
  externalId: string;
  name: string;
  brand?: string;
  description?: string;
  imageUrl?: string;
  productUrl?: string;
  source: string;
}

export interface ProductSearchResult {
  db: (Product & { _count: { userProducts: number } })[];
  external: ExternalProduct[];
}

export interface TrendingProduct extends Product {
  userProducts: (UserProduct & { user: User })[];
}
