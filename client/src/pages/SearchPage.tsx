import { useState, useRef, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Users, Package } from 'lucide-react';
import { usersApi, productsApi } from '../api';
import type { User } from '../types';
import UserCard from '../components/features/UserCard';
import Spinner from '../components/ui/Spinner';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [tab, setTab] = useState<'people' | 'products'>('people');
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setDebouncedQuery(query), 350);
    return () => clearTimeout(debounceRef.current);
  }, [query]);

  const { data: users, isFetching: usersFetching } = useQuery<User[]>({
    queryKey: ['searchUsers', debouncedQuery],
    queryFn: () => usersApi.search(debouncedQuery).then((r) => r.data),
    enabled: debouncedQuery.length > 1 && tab === 'people',
  });

  const { data: productResults, isFetching: productsFetching } = useQuery({
    queryKey: ['searchProducts', debouncedQuery],
    queryFn: () => productsApi.search(debouncedQuery).then((r) => r.data),
    enabled: debouncedQuery.length > 1 && tab === 'products',
  });

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold text-driftwood">Search</h1>

      {/* Search input */}
      <div className="relative">
        <Search size={16} className="absolute left-4 top-3.5 text-gray-400" />
        <input
          ref={inputRef}
          className="input pl-10 text-base"
          placeholder="Search for people or products..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {(usersFetching || productsFetching) && (
          <div className="absolute right-4 top-3.5"><Spinner size="sm" /></div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
        {[
          { id: 'people', label: 'People', icon: Users },
          { id: 'products', label: 'Products', icon: Package },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id as typeof tab)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === id ? 'bg-white text-driftwood shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {/* Results */}
      {debouncedQuery.length < 2 ? (
        <div className="text-center py-16">
          <Search size={40} className="text-slate-muted mx-auto mb-3" />
          <p className="text-gray-400">Type to search for {tab}...</p>
        </div>
      ) : tab === 'people' ? (
        <div className="space-y-3">
          {users && users.length > 0 ? (
            users.map((u) => <UserCard key={u.id} user={u} />)
          ) : !usersFetching ? (
            <div className="card p-12 text-center">
              <p className="text-gray-400">No people found for "{debouncedQuery}"</p>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="space-y-3">
          {productResults && (productResults.db.length > 0 || productResults.external.length > 0) ? (
            <>
              {productResults.db.map((p: { id: string; name: string; brand?: string | null; imageUrl?: string | null; _count?: { userProducts: number }; category: { name: string; parent?: { name: string } | null } }) => (
                <div key={p.id} className="card p-4 flex items-center gap-3">
                  {p.imageUrl && (
                    <img src={p.imageUrl} alt={p.name} className="w-12 h-12 rounded-xl object-cover" />
                  )}
                  <div>
                    <p className="font-semibold text-driftwood">{p.name}</p>
                    {p.brand && <p className="text-sm text-gray-500">{p.brand}</p>}
                    <p className="text-xs text-haze-600 mt-0.5">
                      {p.category.parent?.name ?? p.category.name} ·{' '}
                      {p._count?.userProducts ?? 0} users
                    </p>
                  </div>
                </div>
              ))}
              {productResults.external.map((p: { externalId: string; name: string; brand?: string; imageUrl?: string; source: string }) => (
                <div key={p.externalId} className="card p-4 flex items-center gap-3 opacity-75">
                  {p.imageUrl && (
                    <img src={p.imageUrl} alt={p.name} className="w-12 h-12 rounded-xl object-cover" />
                  )}
                  <div>
                    <p className="font-semibold text-driftwood">{p.name}</p>
                    {p.brand && <p className="text-sm text-gray-500">{p.brand}</p>}
                    <p className="text-xs text-gray-400 mt-0.5">via {p.source}</p>
                  </div>
                </div>
              ))}
            </>
          ) : !productsFetching ? (
            <div className="card p-12 text-center">
              <p className="text-gray-400">No products found for "{debouncedQuery}"</p>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
