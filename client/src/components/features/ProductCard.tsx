import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Star, MoreHorizontal, Trash2, Package, ExternalLink } from 'lucide-react';
import { clsx } from 'clsx';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { productsApi } from '../../api';
import type { UserProduct } from '../../types';
import Avatar from '../ui/Avatar';
import Badge from '../ui/Badge';
import CommentSection from './CommentSection';
import { useAuth } from '../../contexts/AuthContext';

interface ProductCardProps {
  userProduct: UserProduct;
  showUser?: boolean;
  onRemove?: (id: string) => void;
}

export default function ProductCard({ userProduct, showUser = false, onRemove }: ProductCardProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [liked, setLiked] = useState(userProduct.likedByMe ?? false);
  const [likeCount, setLikeCount] = useState(userProduct._count?.likes ?? 0);
  const [showComments, setShowComments] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [imgError, setImgError] = useState(false);

  const isOwner = user?.id === userProduct.userId;
  const product = userProduct.product;
  const category = product.category.parent ?? product.category;
  const subCategory = product.category.parent ? product.category : null;

  const handleLike = async () => {
    try {
      const prev = liked;
      setLiked(!prev);
      setLikeCount((c) => prev ? c - 1 : c + 1);
      await productsApi.toggleLike(userProduct.id);
    } catch {
      setLiked(liked);
      setLikeCount(userProduct._count?.likes ?? 0);
    }
  };

  const handleRemove = async () => {
    if (!window.confirm('Remove this product from your collection?')) return;
    try {
      await productsApi.remove(userProduct.id);
      toast.success('Product removed');
      onRemove?.(userProduct.id);
      queryClient.invalidateQueries({ queryKey: ['userProducts'] });
    } catch {
      toast.error('Failed to remove product');
    }
  };

  return (
    <article className="card overflow-hidden group animate-fade-in">
      {/* User header (for feed view) */}
      {showUser && userProduct.user && (
        <div className="flex items-center gap-3 px-4 pt-4 pb-2">
          <Link to={`/profile/${userProduct.user.username}`}>
            <Avatar src={userProduct.user.avatarUrl} name={userProduct.user.displayName} size="sm" />
          </Link>
          <div className="flex-1 min-w-0">
            <Link
              to={`/profile/${userProduct.user.username}`}
              className="text-sm font-semibold text-gray-900 hover:text-haze-600 transition-colors"
            >
              {userProduct.user.displayName}
            </Link>
            <p className="text-xs text-gray-400 truncate">
              added to{' '}
              <Link
                to={`/category/${category.slug}`}
                className="text-haze-600 hover:underline"
              >
                {subCategory?.name ?? category.name}
              </Link>
            </p>
          </div>
          <span className="text-xs text-slate-muted">
            {new Date(userProduct.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        </div>
      )}

      <div className="flex gap-4 p-4">
        {/* Product image */}
        <div className="flex-shrink-0">
          {product.imageUrl && !imgError ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-20 h-20 rounded-xl object-cover bg-gray-100"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-haze-50 to-haze-100 flex items-center justify-center">
              <Package size={28} className="text-haze-400" />
            </div>
          )}
        </div>

        {/* Product info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold text-gray-900 text-sm leading-snug">{product.name}</h3>
              {product.brand && (
                <p className="text-xs text-gray-500 mt-0.5">{product.brand}</p>
              )}
            </div>
            {isOwner && (
              <div className="relative">
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="p-1 rounded-lg text-gray-300 hover:text-gray-500 hover:bg-gray-100 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <MoreHorizontal size={16} />
                </button>
                {showMenu && (
                  <>
                    <div className="fixed inset-0" onClick={() => setShowMenu(false)} />
                    <div className="absolute right-0 top-6 bg-white border border-gray-100 rounded-xl shadow-lg py-1 z-10 w-36">
                      <button
                        onClick={() => { setShowMenu(false); handleRemove(); }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 size={14} />
                        Remove
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Category badge */}
          {!showUser && (
            <div className="mt-1.5">
              <Link to={`/category/${category.slug}`}>
                <Badge variant="brand">
                  {subCategory?.name ?? category.name}
                </Badge>
              </Link>
            </div>
          )}

          {/* Rating */}
          {userProduct.rating && (
            <div className="flex items-center gap-0.5 mt-1.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={12}
                  className={clsx(
                    i < userProduct.rating! ? 'fill-amber-400 text-amber-400' : 'text-gray-200',
                  )}
                />
              ))}
            </div>
          )}

          {/* User note */}
          {userProduct.note && (
            <p className="text-sm text-gray-600 mt-2 leading-relaxed italic">
              "{userProduct.note}"
            </p>
          )}

          {/* External product link */}
          {product.productUrl && (
            <a
              href={product.productUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-slate-muted hover:text-haze-600 transition-colors mt-1.5"
            >
              <ExternalLink size={11} />
              View product
            </a>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 px-4 pb-3 border-t border-gray-50 pt-2">
        <button
          onClick={handleLike}
          className={clsx(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
            liked
              ? 'text-rose-500 bg-rose-50'
              : 'text-gray-500 hover:text-rose-500 hover:bg-rose-50',
          )}
        >
          <Heart size={15} className={liked ? 'fill-rose-500' : ''} />
          <span>{likeCount}</span>
        </button>

        <button
          onClick={() => setShowComments(!showComments)}
          className={clsx(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
            showComments
              ? 'text-haze-600 bg-haze-50'
              : 'text-gray-500 hover:text-haze-600 hover:bg-haze-50',
          )}
        >
          <MessageCircle size={15} />
          <span>{userProduct._count?.comments ?? 0}</span>
        </button>

        {userProduct._count && userProduct._count.likes > 1 && (
          <span className="ml-auto text-xs text-gray-400">
            {userProduct._count.likes} people love this
          </span>
        )}
      </div>

      {/* Comments */}
      {showComments && (
        <div className="border-t border-gray-100">
          <CommentSection userProductId={userProduct.id} />
        </div>
      )}
    </article>
  );
}
