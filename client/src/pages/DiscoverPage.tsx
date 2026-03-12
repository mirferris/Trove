import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { TrendingUp, Users, Package, ChevronRight } from 'lucide-react';
import { discoverApi, categoriesApi } from '../api';
import type { TrendingProduct, User, Category } from '../types';
import UserCard from '../components/features/UserCard';
import Spinner from '../components/ui/Spinner';
import Badge from '../components/ui/Badge';

export default function DiscoverPage() {
  const [tab, setTab] = useState<'trending' | 'people' | 'categories'>('trending');
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);

  const { data: trending, isLoading: trendingLoading } = useQuery<TrendingProduct[]>({
    queryKey: ['trending', categoryFilter],
    queryFn: () =>
      discoverApi
        .getTrending({ category: categoryFilter ?? undefined, limit: 20 })
        .then((r) => r.data),
    enabled: tab === 'trending',
  });

  const { data: suggestedUsers, isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ['suggestedUsers'],
    queryFn: () => discoverApi.getSuggestedUsers().then((r) => r.data),
    enabled: tab === 'people',
  });

  const { data: categories, isLoading: catsLoading } = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getAll().then((r) => r.data),
    enabled: tab === 'categories',
  });

  const { data: allCategories } = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getAll().then((r) => r.data),
  });

  const tabs = [
    { id: 'trending', label: 'Trending', icon: TrendingUp },
    { id: 'people', label: 'People', icon: Users },
    { id: 'categories', label: 'Categories', icon: Package },
  ] as const;

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-driftwood">Discover</h1>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === id ? 'bg-white text-driftwood shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {/* Trending tab */}
      {tab === 'trending' && (
        <div className="space-y-4">
          {/* Category filter */}
          {allCategories && (
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setCategoryFilter(null)}
                className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${
                  !categoryFilter
                    ? 'bg-haze-500 text-white'
                    : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                All
              </button>
              {allCategories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setCategoryFilter(cat.slug)}
                  className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${
                    categoryFilter === cat.slug
                      ? 'bg-haze-500 text-white'
                      : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}

          {trendingLoading ? (
            <div className="flex justify-center py-12"><Spinner size="lg" /></div>
          ) : !trending || trending.length === 0 ? (
            <div className="card p-12 text-center">
              <p className="text-gray-500">No trending products yet. Be the first to add some!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {trending.map((product) => (
                <TrendingProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* People tab */}
      {tab === 'people' && (
        <div className="space-y-3">
          {usersLoading ? (
            <div className="flex justify-center py-12"><Spinner size="lg" /></div>
          ) : !suggestedUsers || suggestedUsers.length === 0 ? (
            <div className="card p-12 text-center">
              <p className="text-gray-500">No users to suggest right now.</p>
            </div>
          ) : (
            suggestedUsers.map((u) => <UserCard key={u.id} user={u} />)
          )}
        </div>
      )}

      {/* Categories tab */}
      {tab === 'categories' && (
        <div className="space-y-4">
          {catsLoading ? (
            <div className="flex justify-center py-12"><Spinner size="lg" /></div>
          ) : (
            categories?.map((cat) => (
              <div key={cat.id} className="card p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-driftwood">{cat.name}</h3>
                    <p className="text-xs text-gray-400">{cat.description}</p>
                  </div>
                  <Link
                    to={`/category/${cat.slug}`}
                    className="text-sm text-haze-600 font-medium hover:underline flex items-center gap-0.5"
                  >
                    Browse <ChevronRight size={14} />
                  </Link>
                </div>
                {cat.children && cat.children.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {cat.children.map((child) => (
                      <Link key={child.id} to={`/category/${child.slug}`}>
                        <Badge variant="default">
                          {child.name}
                        </Badge>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function TrendingProductCard({ product }: { product: TrendingProduct }) {
  return (
    <div className="card p-4">
      <div className="flex items-start gap-4">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
        ) : (
          <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-haze-50 to-haze-100 flex items-center justify-center flex-shrink-0">
            <Package size={24} className="text-haze-400" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-driftwood">{product.name}</h3>
          {product.brand && <p className="text-sm text-gray-500">{product.brand}</p>}
          <div className="flex items-center gap-2 mt-1">
            <Link to={`/category/${(product.category.parent ?? product.category).slug}`}>
              <Badge variant="brand">
                {product.category.name}
              </Badge>
            </Link>
            <Badge variant="green">
              {product._count?.userProducts} {product._count?.userProducts === 1 ? 'person' : 'people'} use this
            </Badge>
          </div>

          {/* Preview of who uses it */}
          {product.userProducts && product.userProducts.length > 0 && (
            <div className="mt-2 flex items-center gap-2">
              <div className="flex -space-x-2">
                {product.userProducts.slice(0, 3).map((up) => (
                  <Link key={up.id} to={`/profile/${up.user?.username}`}>
                    <img
                      src={up.user?.avatarUrl ?? ''}
                      alt={up.user?.displayName ?? ''}
                      className="w-6 h-6 rounded-full ring-2 ring-white object-cover"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                  </Link>
                ))}
              </div>
              <p className="text-xs text-gray-500">
                {product.userProducts.slice(0, 2).map((up) => up.user?.displayName).join(', ')}
                {(product._count?.userProducts ?? 0) > 2
                  ? ` and ${(product._count?.userProducts ?? 0) - 2} more`
                  : ''}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
