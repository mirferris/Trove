import { useQuery } from '@tanstack/react-query';
import { UserPlus, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { feedApi, discoverApi } from '../api';
import type { UserProduct, User } from '../types';
import ProductCard from '../components/features/ProductCard';
import UserCard from '../components/features/UserCard';
import Spinner from '../components/ui/Spinner';
import { useState } from 'react';

export default function FeedPage() {
  const [page] = useState(1);

  const { data: feed, isLoading } = useQuery({
    queryKey: ['feed', page],
    queryFn: () => feedApi.getFeed(page).then((r) => r.data),
  });

  const { data: suggestedUsers } = useQuery<User[]>({
    queryKey: ['suggestedUsers'],
    queryFn: () => discoverApi.getSuggestedUsers().then((r) => r.data),
  });

  return (
    <div className="flex gap-6">
      {/* Feed */}
      <div className="flex-1 min-w-0 space-y-4">
        <h1 className="text-xl font-bold text-driftwood">Your Feed</h1>

        {isLoading ? (
          <div className="flex justify-center py-12"><Spinner size="lg" /></div>
        ) : !feed || feed.items.length === 0 ? (
          <EmptyFeed />
        ) : (
          feed.items.map((item: UserProduct) => (
            <ProductCard key={item.id} userProduct={item} showUser />
          ))
        )}
      </div>

      {/* Right sidebar — suggested users */}
      {suggestedUsers && suggestedUsers.length > 0 && (
        <aside className="hidden lg:block w-72 flex-shrink-0 space-y-4 sticky top-20 self-start">
          <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <UserPlus size={15} />
            Suggested to Follow
          </h2>
          <div className="space-y-2">
            {suggestedUsers.slice(0, 5).map((u) => (
              <UserCard key={u.id} user={u} />
            ))}
          </div>
          <Link
            to="/discover"
            className="text-sm text-haze-600 font-medium hover:underline flex items-center gap-1"
          >
            <Compass size={14} />
            Explore discover
          </Link>
        </aside>
      )}
    </div>
  );
}

function EmptyFeed() {
  return (
    <div className="card p-12 text-center">
      <Compass size={40} className="text-haze-300 mx-auto mb-4" />
      <h2 className="text-xl font-bold text-driftwood mb-2">Your feed is empty</h2>
      <p className="text-gray-500 mb-6 max-w-sm mx-auto">
        Follow some friends to see what products they're recommending!
      </p>
      <div className="flex gap-3 justify-center">
        <Link to="/discover" className="btn-primary">
          <Compass size={15} />
          Find people to follow
        </Link>
      </div>
    </div>
  );
}
