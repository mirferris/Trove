import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Package, Users, ArrowLeft } from 'lucide-react';
import { categoriesApi } from '../api';
import type { TrendingProduct, Category } from '../types';
import Spinner from '../components/ui/Spinner';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();

  const { data, isLoading } = useQuery({
    queryKey: ['categoryTrending', slug],
    queryFn: () => categoriesApi.getTrending(slug!).then((r) => r.data),
    enabled: !!slug,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  const category: Category | undefined = data?.category;
  const products: TrendingProduct[] = data?.items ?? [];

  if (!category) {
    return (
      <div className="card p-12 text-center">
        <p className="text-gray-500">Category not found.</p>
        <Link to="/discover" className="btn-primary mt-4 inline-flex">Back to Discover</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link to="/discover" className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-haze-600 mb-4 transition-colors">
          <ArrowLeft size={14} /> Back to Discover
        </Link>
        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-haze-50 to-haze-100 flex items-center justify-center">
              <Package size={28} className="text-haze-500" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-driftwood">{category.name}</h1>
              {category.description && (
                <p className="text-gray-500 mt-1">{category.description}</p>
              )}
              <p className="text-sm text-haze-600 font-medium mt-1">
                {data?.total ?? 0} products from Trove users
              </p>
            </div>
          </div>

          {/* Sub-categories */}
          {category.children && category.children.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-100">
              <Link to={`/category/${category.slug}`}>
                <Badge variant="brand">All {category.name}</Badge>
              </Link>
              {category.children.map((child) => (
                <Link key={child.id} to={`/category/${child.slug}`}>
                  <Badge variant="default">{child.name}</Badge>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Products grid */}
      {products.length === 0 ? (
        <div className="card p-12 text-center">
          <Package size={40} className="text-haze-300 mx-auto mb-3" />
          <p className="text-gray-500">No products in this category yet.</p>
          <p className="text-sm text-gray-400 mt-1">Be the first to add one to your collection!</p>
        </div>
      ) : (
        <div className="space-y-4">
          <h2 className="font-semibold text-gray-700 text-sm">
            Most popular · sorted by Trove users
          </h2>
          {products.map((product, index) => (
            <CategoryProductCard key={product.id} product={product} rank={index + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

function CategoryProductCard({ product, rank }: { product: TrendingProduct; rank: number }) {
  return (
    <div className="card p-4">
      <div className="flex items-start gap-4">
        {/* Rank */}
        <div className="flex-shrink-0 w-8 text-center">
          <span className={`text-lg font-bold ${rank <= 3 ? 'text-moss-500' : 'text-gray-300'}`}>
            #{rank}
          </span>
        </div>

        {/* Product image */}
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
        ) : (
          <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-haze-50 to-haze-100 flex items-center justify-center flex-shrink-0">
            <Package size={24} className="text-haze-300" />
          </div>
        )}

        {/* Info */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-driftwood">{product.name}</h3>
          {product.brand && <p className="text-sm text-gray-500">{product.brand}</p>}
          {product.description && (
            <p className="text-sm text-gray-400 mt-0.5 truncate">{product.description}</p>
          )}

          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <div className="flex items-center gap-1.5 text-sm text-gray-600">
              <Users size={13} className="text-haze-500" />
              <span className="font-semibold text-haze-600">{product._count?.userProducts}</span>
              <span>{product._count?.userProducts === 1 ? 'person uses' : 'people use'} this</span>
            </div>
          </div>

          {/* Who uses it */}
          {product.userProducts && product.userProducts.length > 0 && (
            <div className="mt-3 flex items-center gap-2">
              <div className="flex -space-x-1.5">
                {product.userProducts.slice(0, 4).map((up) => (
                  <Link key={up.id} to={`/profile/${up.user?.username}`}>
                    <Avatar
                      src={up.user?.avatarUrl}
                      name={up.user?.displayName ?? 'User'}
                      size="xs"
                    />
                  </Link>
                ))}
              </div>
              <p className="text-xs text-gray-500 truncate">
                {product.userProducts.slice(0, 2).map((up) => up.user?.displayName).join(', ')}
                {(product._count?.userProducts ?? 0) > 2
                  ? ` +${(product._count?.userProducts ?? 0) - 2} more`
                  : ''}
              </p>
            </div>
          )}

          {/* Latest note */}
          {product.userProducts?.[0]?.note && (
            <p className="text-sm text-gray-600 mt-2 italic">
              "{product.userProducts[0].note}"
              <span className="not-italic text-gray-400 text-xs ml-1">
                — {product.userProducts[0].user?.displayName}
              </span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
