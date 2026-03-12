import { Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { UserPlus, UserMinus } from 'lucide-react';
import { usersApi } from '../../api';
import type { User } from '../../types';
import Avatar from '../ui/Avatar';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

interface UserCardProps {
  user: User;
  onFollowChange?: (username: string, following: boolean) => void;
}

export default function UserCard({ user: profile, onFollowChange }: UserCardProps) {
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();

  const followMutation = useMutation({
    mutationFn: () =>
      profile.isFollowing
        ? usersApi.unfollow(profile.username)
        : usersApi.follow(profile.username),
    onSuccess: () => {
      const newFollowing = !profile.isFollowing;
      onFollowChange?.(profile.username, newFollowing);
      queryClient.invalidateQueries({ queryKey: ['suggestedUsers'] });
      queryClient.invalidateQueries({ queryKey: ['profile', profile.username] });
      toast.success(newFollowing ? `Following ${profile.displayName}` : `Unfollowed ${profile.displayName}`);
    },
    onError: () => toast.error('Failed to update follow'),
  });

  return (
    <div className="card p-4 flex items-center gap-3">
      <Link to={`/profile/${profile.username}`} className="flex-shrink-0">
        <Avatar src={profile.avatarUrl} name={profile.displayName} size="md" />
      </Link>

      <div className="flex-1 min-w-0">
        <Link to={`/profile/${profile.username}`}>
          <p className="font-semibold text-sm text-gray-900 hover:text-haze-600 transition-colors truncate">
            {profile.displayName}
          </p>
        </Link>
        <p className="text-xs text-gray-400 truncate">@{profile.username}</p>
        {profile.bio && (
          <p className="text-xs text-gray-500 truncate mt-0.5">{profile.bio}</p>
        )}
        <div className="flex items-center gap-3 mt-1">
          <span className="text-xs text-gray-400">
            <span className="font-medium text-gray-700">{profile._count?.followers ?? 0}</span> followers
          </span>
          <span className="text-xs text-gray-400">
            <span className="font-medium text-gray-700">{profile._count?.userProducts ?? 0}</span> products
          </span>
        </div>
      </div>

      {currentUser && currentUser.id !== profile.id && (
        <button
          onClick={() => followMutation.mutate()}
          disabled={followMutation.isPending}
          className={profile.isFollowing ? 'btn-secondary text-xs px-3 py-1.5' : 'btn-primary text-xs px-3 py-1.5'}
        >
          {profile.isFollowing ? (
            <><UserMinus size={13} />Unfollow</>
          ) : (
            <><UserPlus size={13} />Follow</>
          )}
        </button>
      )}
    </div>
  );
}
