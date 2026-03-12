import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Settings, UserPlus, UserMinus, Package, Star, ExternalLink, Heart, MessageCircle, Trash2, Pencil } from 'lucide-react';
import { clsx } from 'clsx';
import { usersApi, authApi, productsApi } from '../api';
import type { UserProduct, Category, User } from '../types';
import { useAuth } from '../contexts/AuthContext';
import Avatar from '../components/ui/Avatar';
import ImageUpload from '../components/ui/ImageUpload';
import AddProductModal from '../components/features/AddProductModal';
import CommentSection from '../components/features/CommentSection';
import Spinner from '../components/ui/Spinner';
import Modal from '../components/ui/Modal';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { username } = useParams<{ username: string }>();
  const { user: currentUser, refreshUser } = useAuth();
  const queryClient = useQueryClient();
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({ displayName: '', bio: '', avatarUrl: '' });
  const [showFollowers, setShowFollowers] = useState<'followers' | 'following' | null>(null);
  const [expandedTile, setExpandedTile] = useState<string | null>(null);

  const isOwner = currentUser?.username === username;

  const { data: profile, isLoading: profileLoading } = useQuery<User>({
    queryKey: ['profile', username],
    queryFn: () => usersApi.getProfile(username!).then((r) => r.data),
    enabled: !!username,
  });

  const { data: productsData, isLoading: productsLoading } = useQuery({
    queryKey: ['userProducts', username, activeCategory],
    queryFn: () =>
      usersApi
        .getUserProducts(username!, { category: activeCategory ?? undefined })
        .then((r) => r.data),
    enabled: !!username,
  });

  const { data: followers } = useQuery<User[]>({
    queryKey: ['followers', username],
    queryFn: () => usersApi.getFollowers(username!).then((r) => r.data),
    enabled: showFollowers === 'followers',
  });

  const { data: following } = useQuery<User[]>({
    queryKey: ['following', username],
    queryFn: () => usersApi.getFollowing(username!).then((r) => r.data),
    enabled: showFollowers === 'following',
  });

  const followMutation = useMutation({
    mutationFn: () =>
      profile?.isFollowing
        ? usersApi.unfollow(username!)
        : usersApi.follow(username!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', username] });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
    onError: () => toast.error('Failed to update follow'),
  });

  const editMutation = useMutation({
    mutationFn: (data: { displayName: string; bio: string; avatarUrl: string }) =>
      authApi.updateProfile(data),
    onSuccess: () => {
      refreshUser();
      queryClient.invalidateQueries({ queryKey: ['profile', username] });
      setShowEditModal(false);
      toast.success('Profile updated!');
    },
    onError: () => toast.error('Failed to update profile'),
  });

  const handleEditOpen = () => {
    setEditForm({
      displayName: profile?.displayName ?? '',
      bio: profile?.bio ?? '',
      avatarUrl: profile?.avatarUrl ?? '',
    });
    setShowEditModal(true);
  };

  const handleRemove = async (userProductId: string) => {
    if (!window.confirm('Remove this product from your collection?')) return;
    try {
      await productsApi.remove(userProductId);
      toast.success('Product removed');
      setExpandedTile(null);
      queryClient.setQueryData(
        ['userProducts', username, activeCategory],
        (old: { items: UserProduct[] } | undefined) =>
          old ? { ...old, items: old.items.filter((x) => x.id !== userProductId) } : old,
      );
      queryClient.invalidateQueries({ queryKey: ['profile', username] });
    } catch {
      toast.error('Failed to remove product');
    }
  };

  if (profileLoading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="card p-12 text-center">
        <p className="text-gray-500">User not found.</p>
      </div>
    );
  }

  // Group products by parent category for category tabs
  const products: UserProduct[] = productsData?.items ?? [];
  const allCategories: Category[] = [];
  products.forEach((up) => {
    const parentCat = up.product.category.parent ?? up.product.category;
    if (!allCategories.find((c) => c.id === parentCat.id)) {
      allCategories.push(parentCat);
    }
  });

  return (
    <div className="space-y-6">
      {/* Profile header */}
      <div className="card overflow-hidden">
        {/* Cover gradient */}
        <div className="h-24 bg-gradient-to-r from-haze-500 to-haze-600" />

        <div className="px-6 pb-6">
          <div className="flex items-end justify-between -mt-10 mb-4">
            <Avatar
              src={profile.avatarUrl}
              name={profile.displayName}
              size="xl"
              className="ring-4 ring-white"
            />
            <div className="flex gap-2 pb-1">
              {isOwner ? (
                <>
                  <button onClick={handleEditOpen} className="btn-outline gap-1.5">
                    <Settings size={14} />
                    Edit profile
                  </button>
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="btn-primary gap-1.5"
                  >
                    <Plus size={14} />
                    Add product
                  </button>
                </>
              ) : (
                <button
                  onClick={() => followMutation.mutate()}
                  disabled={followMutation.isPending}
                  className={profile.isFollowing ? 'btn-secondary' : 'btn-primary'}
                >
                  {profile.isFollowing ? (
                    <><UserMinus size={14} />Unfollow</>
                  ) : (
                    <><UserPlus size={14} />Follow</>
                  )}
                </button>
              )}
            </div>
          </div>

          <div>
            <h1 className="text-2xl font-bold text-driftwood">{profile.displayName}</h1>
            <p className="text-gray-500 text-sm">@{profile.username}</p>
            {profile.bio && (
              <p className="text-gray-600 mt-2 max-w-xl">{profile.bio}</p>
            )}
          </div>

          {/* Stats */}
          <div className="flex items-center gap-6 mt-4">
            <button
              onClick={() => setShowFollowers('followers')}
              className="text-sm hover:text-haze-600 transition-colors"
            >
              <span className="font-bold text-driftwood">{profile._count?.followers ?? 0}</span>
              <span className="text-gray-500 ml-1">followers</span>
            </button>
            <button
              onClick={() => setShowFollowers('following')}
              className="text-sm hover:text-haze-600 transition-colors"
            >
              <span className="font-bold text-driftwood">{profile._count?.following ?? 0}</span>
              <span className="text-gray-500 ml-1">following</span>
            </button>
            <div className="text-sm">
              <span className="font-bold text-driftwood">{profile._count?.userProducts ?? 0}</span>
              <span className="text-gray-500 ml-1">products</span>
            </div>
          </div>
        </div>
      </div>

      {/* Category filter tabs */}
      {(productsData?.total ?? 0) > 0 && (
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setActiveCategory(null)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              activeCategory === null
                ? 'bg-haze-500 text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            All
          </button>
          {allCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.slug)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeCategory === cat.slug
                  ? 'bg-haze-500 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}

      {/* Products — tile grid */}
      {productsLoading ? (
        <div className="flex justify-center py-8"><Spinner size="lg" /></div>
      ) : products.length === 0 ? (
        <div className="card p-12 text-center">
          <Package size={40} className="text-haze-300 mx-auto mb-3" />
          <p className="text-gray-500 mb-4">
            {isOwner ? 'You haven\'t added any products yet.' : `${profile.displayName} hasn't added any products yet.`}
          </p>
          {isOwner && (
            <button onClick={() => setShowAddModal(true)} className="btn-primary">
              <Plus size={15} />
              Add your first product
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {products.map((up) => (
            <ProfileProductTile
              key={up.id}
              userProduct={up}
              isOwner={isOwner}
              isExpanded={expandedTile === up.id}
              onToggle={() => setExpandedTile(expandedTile === up.id ? null : up.id)}
              onRemove={() => handleRemove(up.id)}
            />
          ))}
        </div>
      )}

      {/* Add Product Modal */}
      <AddProductModal open={showAddModal} onClose={() => setShowAddModal(false)} />

      {/* Edit Profile Modal */}
      <Modal open={showEditModal} onClose={() => setShowEditModal(false)} title="Edit Profile" size="sm">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Display name</label>
            <input
              className="input"
              value={editForm.displayName}
              onChange={(e) => setEditForm({ ...editForm, displayName: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Bio</label>
            <textarea
              className="input resize-none"
              rows={3}
              value={editForm.bio}
              onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
              placeholder="Tell others what you're into..."
              maxLength={300}
            />
          </div>
          <ImageUpload
            label="Profile photo"
            value={editForm.avatarUrl}
            onChange={(url) => setEditForm({ ...editForm, avatarUrl: url })}
            shape="circle"
          />
          <div className="flex gap-3">
            <button onClick={() => setShowEditModal(false)} className="btn-secondary flex-1">
              Cancel
            </button>
            <button
              onClick={() => editMutation.mutate(editForm)}
              disabled={editMutation.isPending}
              className="btn-primary flex-1"
            >
              {editMutation.isPending ? <Spinner size="sm" /> : 'Save changes'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Followers/Following Modal */}
      <Modal
        open={showFollowers !== null}
        onClose={() => setShowFollowers(null)}
        title={showFollowers === 'followers' ? 'Followers' : 'Following'}
        size="sm"
      >
        <div className="space-y-3 max-h-80 overflow-y-auto -mx-2 px-2">
          {(showFollowers === 'followers' ? followers : following)?.map((u) => (
            <div key={u.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50">
              <Link to={`/profile/${u.username}`} onClick={() => setShowFollowers(null)}>
                <Avatar src={u.avatarUrl} name={u.displayName} size="sm" />
              </Link>
              <div className="flex-1 min-w-0">
                <Link to={`/profile/${u.username}`} onClick={() => setShowFollowers(null)}>
                  <p className="font-semibold text-sm text-gray-900 hover:text-haze-600">{u.displayName}</p>
                </Link>
                <p className="text-xs text-gray-400">@{u.username}</p>
              </div>
            </div>
          )) ?? <div className="flex justify-center py-4"><Spinner /></div>}
        </div>
      </Modal>

      {/* Expanded tile detail modal */}
      {expandedTile && (
        <TileDetailModal
          userProduct={products.find((p) => p.id === expandedTile)!}
          isOwner={isOwner}
          onClose={() => setExpandedTile(null)}
          onRemove={() => handleRemove(expandedTile)}
        />
      )}
    </div>
  );
}

function ProfileProductTile({
  userProduct,
  isOwner,
  isExpanded,
  onToggle,
  onRemove,
}: {
  userProduct: UserProduct;
  isOwner: boolean;
  isExpanded: boolean;
  onToggle: () => void;
  onRemove: () => void;
}) {
  const [imgError, setImgError] = useState(false);
  const product = userProduct.product;

  return (
    <button
      onClick={onToggle}
      className="card overflow-hidden text-left group animate-fade-in cursor-pointer hover:shadow-md transition-shadow"
    >
      {/* Image area */}
      <div className="aspect-square relative overflow-hidden bg-haze-50">
        {product.imageUrl && !imgError ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-haze-50 to-haze-100">
            {product.brand ? (
              <span className="text-4xl font-bold text-haze-300">
                {product.brand.charAt(0).toUpperCase()}
              </span>
            ) : (
              <Package size={40} className="text-haze-300" />
            )}
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-driftwood/0 group-hover:bg-driftwood/50 transition-all flex items-end">
          <div className="p-3 w-full opacity-0 group-hover:opacity-100 transition-opacity">
            {userProduct.note && (
              <p className="text-white text-xs leading-snug line-clamp-2 italic">
                "{userProduct.note}"
              </p>
            )}
            <div className="flex items-center gap-3 mt-1">
              {product.productUrl && (
                <span className="text-white/80 text-xs flex items-center gap-0.5">
                  <ExternalLink size={10} />
                  View
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Info below image */}
      <div className="p-3">
        <h3 className="font-semibold text-driftwood text-sm leading-snug truncate">{product.name}</h3>
        {product.brand && (
          <p className="text-xs text-slate-muted mt-0.5 truncate">{product.brand}</p>
        )}
        {userProduct.rating && (
          <div className="flex items-center gap-0.5 mt-1.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                size={10}
                className={clsx(
                  i < userProduct.rating! ? 'fill-amber-400 text-amber-400' : 'text-gray-200',
                )}
              />
            ))}
          </div>
        )}
      </div>
    </button>
  );
}

function TileDetailModal({
  userProduct,
  isOwner,
  onClose,
  onRemove,
}: {
  userProduct: UserProduct;
  isOwner: boolean;
  onClose: () => void;
  onRemove: () => void;
}) {
  const queryClient = useQueryClient();
  const [liked, setLiked] = useState(userProduct.likedByMe ?? false);
  const [likeCount, setLikeCount] = useState(userProduct._count?.likes ?? 0);
  const [showComments, setShowComments] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    name: userProduct.product.name,
    brand: userProduct.product.brand ?? '',
    description: userProduct.product.description ?? '',
    imageUrl: userProduct.product.imageUrl ?? '',
    productUrl: userProduct.product.productUrl ?? '',
    note: userProduct.note ?? '',
    rating: userProduct.rating as number | null,
  });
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
      setLiked(userProduct.likedByMe ?? false);
      setLikeCount(userProduct._count?.likes ?? 0);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await productsApi.update(userProduct.id, {
        name: editForm.name,
        brand: editForm.brand || null,
        description: editForm.description || null,
        imageUrl: editForm.imageUrl || null,
        productUrl: editForm.productUrl || null,
        note: editForm.note || undefined,
        rating: editForm.rating,
      });
      toast.success('Product updated!');
      queryClient.invalidateQueries({ queryKey: ['userProducts'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      setEditing(false);
    } catch {
      toast.error('Failed to update product');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open onClose={onClose} title={editing ? 'Edit Product' : product.name} size="md">
      <div className="space-y-4">
        {editing ? (
          /* Edit mode */
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Name</label>
              <input
                className="input"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Brand</label>
              <input
                className="input"
                value={editForm.brand}
                onChange={(e) => setEditForm({ ...editForm, brand: e.target.value })}
                placeholder="Optional"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
              <textarea
                className="input resize-none"
                rows={2}
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                placeholder="Optional"
                maxLength={500}
              />
            </div>
            <ImageUpload
              label="Product image"
              value={editForm.imageUrl}
              onChange={(url) => setEditForm({ ...editForm, imageUrl: url })}
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Product URL</label>
              <input
                className="input"
                value={editForm.productUrl}
                onChange={(e) => setEditForm({ ...editForm, productUrl: e.target.value })}
                placeholder="https://..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Your note</label>
              <textarea
                className="input resize-none"
                rows={2}
                value={editForm.note}
                onChange={(e) => setEditForm({ ...editForm, note: e.target.value })}
                placeholder="Why do you love this product?"
                maxLength={500}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Rating</label>
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setEditForm({ ...editForm, rating: editForm.rating === i + 1 ? null : i + 1 })}
                    className="p-0.5"
                  >
                    <Star
                      size={20}
                      className={clsx(
                        i < (editForm.rating ?? 0) ? 'fill-amber-400 text-amber-400' : 'text-gray-300 hover:text-amber-300',
                        'transition-colors cursor-pointer',
                      )}
                    />
                  </button>
                ))}
                {editForm.rating && (
                  <button
                    type="button"
                    onClick={() => setEditForm({ ...editForm, rating: null })}
                    className="text-xs text-gray-400 ml-2 hover:text-gray-600"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setEditing(false)} className="btn-secondary flex-1">Cancel</button>
              <button
                onClick={handleSave}
                disabled={saving || !editForm.name.trim()}
                className="btn-primary flex-1"
              >
                {saving ? <Spinner size="sm" /> : 'Save changes'}
              </button>
            </div>
          </>
        ) : (
          /* View mode */
          <>
            {/* Product image */}
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                {product.imageUrl && !imgError ? (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-24 h-24 rounded-xl object-cover"
                    onError={() => setImgError(true)}
                  />
                ) : (
                  <div className="w-24 h-24 rounded-xl bg-gradient-to-br from-haze-50 to-haze-100 flex items-center justify-center">
                    <Package size={32} className="text-haze-300" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-driftwood text-lg">{product.name}</h3>
                  {isOwner && (
                    <button
                      onClick={() => setEditing(true)}
                      className="flex-shrink-0 p-1.5 rounded-lg text-gray-400 hover:text-haze-600 hover:bg-haze-50 transition-all"
                      title="Edit product"
                    >
                      <Pencil size={14} />
                    </button>
                  )}
                </div>
                {product.brand && <p className="text-sm text-gray-500">{product.brand}</p>}
                <p className="text-xs text-haze-600 mt-1">
                  {subCategory?.name ?? category.name}
                </p>
                {userProduct.rating && (
                  <div className="flex items-center gap-0.5 mt-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={14}
                        className={clsx(
                          i < userProduct.rating! ? 'fill-amber-400 text-amber-400' : 'text-gray-200',
                        )}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Description */}
            {product.description && (
              <p className="text-sm text-gray-600 leading-relaxed">{product.description}</p>
            )}

            {/* Note */}
            {userProduct.note && (
              <p className="text-sm text-gray-600 leading-relaxed italic">
                "{userProduct.note}"
              </p>
            )}

            {/* External link */}
            {product.productUrl && (
              <a
                href={product.productUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-haze-600 hover:text-haze-700 transition-colors"
              >
                <ExternalLink size={13} />
                View product page
              </a>
            )}

            {/* Actions */}
            <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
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
              {isOwner && (
                <button
                  onClick={onRemove}
                  className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"
                >
                  <Trash2 size={14} />
                  Remove
                </button>
              )}
            </div>

            {/* Comments */}
            {showComments && (
              <div className="border-t border-gray-100 -mx-6 px-6">
                <CommentSection userProductId={userProduct.id} />
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  );
}
