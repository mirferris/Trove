import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Plus, Star, Package, ChevronDown } from 'lucide-react';
import { clsx } from 'clsx';
import toast from 'react-hot-toast';
import { productsApi, categoriesApi } from '../../api';
import type { Category, Product, ExternalProduct } from '../../types';
import Modal from '../ui/Modal';
import Spinner from '../ui/Spinner';
import ImageUpload from '../ui/ImageUpload';

interface AddProductModalProps {
  open: boolean;
  onClose: () => void;
  defaultCategory?: Category;
}

type Step = 'search' | 'details';

export default function AddProductModal({ open, onClose, defaultCategory }: AddProductModalProps) {
  const queryClient = useQueryClient();
  const [step, setStep] = useState<Step>('search');
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(defaultCategory ?? null);
  const [selectedProduct, setSelectedProduct] = useState<Product | ExternalProduct | null>(null);
  const [isManual, setIsManual] = useState(false);
  const [note, setNote] = useState('');
  const [rating, setRating] = useState<number>(0);
  const [manualForm, setManualForm] = useState({ name: '', brand: '', description: '', imageUrl: '', productUrl: '' });
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setDebouncedQuery(query), 400);
    return () => clearTimeout(debounceRef.current);
  }, [query]);

  useEffect(() => {
    if (!open) {
      setStep('search');
      setQuery('');
      setSelectedProduct(null);
      setIsManual(false);
      setNote('');
      setRating(0);
      setManualForm({ name: '', brand: '', description: '', imageUrl: '', productUrl: '' });
    }
  }, [open]);

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getAll().then((r) => r.data as Category[]),
  });

  const { data: searchResults, isFetching } = useQuery({
    queryKey: ['productSearch', debouncedQuery, selectedCategory?.slug],
    queryFn: () =>
      productsApi.search(debouncedQuery, selectedCategory?.slug).then((r) => r.data),
    enabled: debouncedQuery.length > 1,
  });

  const addMutation = useMutation({
    mutationFn: (data: Parameters<typeof productsApi.addToProfile>[0]) =>
      productsApi.addToProfile(data),
    onSuccess: () => {
      toast.success('Product added to your collection!');
      queryClient.invalidateQueries({ queryKey: ['userProducts'] });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      onClose();
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      toast.error(msg ?? 'Failed to add product');
    },
  });

  const allCategories = categories?.flatMap((c: Category) => [c, ...(c.children ?? [])]) ?? [];

  const handleSelectProduct = (product: Product | ExternalProduct) => {
    setSelectedProduct(product);
    setStep('details');
  };

  const handleManualAdd = () => {
    setIsManual(true);
    setSelectedProduct(null);
    setStep('details');
  };

  const handleSubmit = () => {
    if (!selectedCategory) {
      toast.error('Please select a category');
      return;
    }

    const baseData = {
      note: note || undefined,
      rating: rating || undefined,
    };

    if (isManual) {
      if (!manualForm.name.trim()) {
        toast.error('Product name is required');
        return;
      }
      addMutation.mutate({
        ...baseData,
        name: manualForm.name,
        brand: manualForm.brand || undefined,
        description: manualForm.description || undefined,
        imageUrl: manualForm.imageUrl || undefined,
        productUrl: manualForm.productUrl || undefined,
        categoryId: selectedCategory.id,
        source: 'manual',
      });
    } else if (selectedProduct) {
      if ('id' in selectedProduct) {
        // DB product
        addMutation.mutate({ ...baseData, productId: selectedProduct.id });
      } else {
        // External product
        addMutation.mutate({
          ...baseData,
          name: selectedProduct.name,
          brand: selectedProduct.brand,
          description: selectedProduct.description,
          imageUrl: selectedProduct.imageUrl,
          externalId: selectedProduct.externalId,
          source: selectedProduct.source,
          productUrl: selectedProduct.productUrl,
          categoryId: selectedCategory.id,
        });
      }
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Add to Your Collection" size="md">
      {step === 'search' ? (
        <div className="space-y-4">
          {/* Category selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Category</label>
            <div className="relative">
              <select
                value={selectedCategory?.id ?? ''}
                onChange={(e) => {
                  const cat = allCategories.find((c: Category) => c.id === e.target.value);
                  setSelectedCategory(cat ?? null);
                }}
                className="input appearance-none pr-8"
              >
                <option value="">Select a category...</option>
                {categories?.map((parent: Category) => (
                  <optgroup key={parent.id} label={parent.name}>
                    {(parent.children ?? []).map((child: Category) => (
                      <option key={child.id} value={child.id}>
                        {child.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-3 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Search for a product
            </label>
            <div className="relative">
              <Search size={15} className="absolute left-3 top-3 text-gray-400" />
              <input
                className="input pl-9"
                placeholder="e.g. CeraVe, AeroPress, Lodge skillet..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoFocus
              />
              {isFetching && (
                <div className="absolute right-3 top-3"><Spinner size="sm" /></div>
              )}
            </div>
          </div>

          {/* Results */}
          {debouncedQuery.length > 1 && (
            <div className="space-y-2 max-h-64 overflow-y-auto -mx-2 px-2">
              {searchResults?.db?.map((p: Product) => (
                <ProductResultItem
                  key={p.id}
                  name={p.name}
                  brand={p.brand}
                  imageUrl={p.imageUrl}
                  badge={`${p._count?.userProducts ?? 0} users`}
                  onClick={() => handleSelectProduct(p)}
                />
              ))}
              {searchResults?.external?.map((p: ExternalProduct) => (
                <ProductResultItem
                  key={p.externalId}
                  name={p.name}
                  brand={p.brand}
                  imageUrl={p.imageUrl}
                  badge="New"
                  onClick={() => handleSelectProduct(p)}
                />
              ))}
              {searchResults && searchResults.db.length === 0 && searchResults.external.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-3">No results found</p>
              )}
            </div>
          )}

          {/* Manual add */}
          <button
            onClick={handleManualAdd}
            className="w-full btn-outline text-haze-600 border-haze-200 hover:bg-haze-50"
          >
            <Plus size={15} />
            Add product manually
          </button>
        </div>
      ) : (
        /* Step 2: Details */
        <div className="space-y-4">
          {isManual ? (
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Product name *</label>
                <input
                  className="input"
                  placeholder="e.g. My Favourite Shampoo"
                  value={manualForm.name}
                  onChange={(e) => setManualForm({ ...manualForm, name: e.target.value })}
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Brand</label>
                <input
                  className="input"
                  placeholder="e.g. L'Oreal"
                  value={manualForm.brand}
                  onChange={(e) => setManualForm({ ...manualForm, brand: e.target.value })}
                />
              </div>
              <ImageUpload
                label="Product image (optional)"
                value={manualForm.imageUrl}
                onChange={(url) => setManualForm({ ...manualForm, imageUrl: url })}
                shape="square"
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Product link (optional)</label>
                <input
                  className="input"
                  placeholder="https://where-you-bought-it.com"
                  value={manualForm.productUrl}
                  onChange={(e) => setManualForm({ ...manualForm, productUrl: e.target.value })}
                />
              </div>
            </div>
          ) : selectedProduct ? (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              {selectedProduct.imageUrl ? (
                <img src={selectedProduct.imageUrl} alt={selectedProduct.name} className="w-12 h-12 rounded-lg object-cover" />
              ) : (
                <div className="w-12 h-12 rounded-lg bg-haze-50 flex items-center justify-center">
                  <Package size={20} className="text-haze-400" />
                </div>
              )}
              <div>
                <p className="font-semibold text-sm text-gray-900">{selectedProduct.name}</p>
                {selectedProduct.brand && <p className="text-xs text-gray-500">{selectedProduct.brand}</p>}
              </div>
            </div>
          ) : null}

          {/* Category (for manual/external) */}
          {(isManual || !('id' in (selectedProduct ?? {}))) && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Category</label>
              <div className="relative">
                <select
                  value={selectedCategory?.id ?? ''}
                  onChange={(e) => {
                    const cat = allCategories.find((c: Category) => c.id === e.target.value);
                    setSelectedCategory(cat ?? null);
                  }}
                  className="input appearance-none pr-8"
                >
                  <option value="">Select a category...</option>
                  {categories?.map((parent: Category) => (
                    <optgroup key={parent.id} label={parent.name}>
                      {(parent.children ?? []).map((child: Category) => (
                        <option key={child.id} value={child.id}>
                          {child.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <ChevronDown size={14} className="absolute right-3 top-3 text-gray-400 pointer-events-none" />
              </div>
            </div>
          )}

          {/* Rating */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Your rating (optional)</label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button key={star} onClick={() => setRating(rating === star ? 0 : star)}>
                  <Star
                    size={24}
                    className={clsx(
                      'transition-colors',
                      star <= rating ? 'fill-amber-400 text-amber-400' : 'text-gray-200 hover:text-amber-300',
                    )}
                  />
                </button>
              ))}
              {rating > 0 && (
                <span className="ml-2 text-sm text-gray-500">{['', 'Poor', 'Fair', 'Good', 'Great', 'Amazing!'][rating]}</span>
              )}
            </div>
          </div>

          {/* Note */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Your note (optional)
            </label>
            <textarea
              className="input resize-none"
              rows={3}
              placeholder="Why do you love it? Any tips?"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={500}
            />
            <p className="text-xs text-gray-400 mt-1 text-right">{note.length}/500</p>
          </div>

          <div className="flex gap-3">
            <button onClick={() => setStep('search')} className="btn-secondary flex-1">
              Back
            </button>
            <button
              onClick={handleSubmit}
              disabled={addMutation.isPending}
              className="btn-primary flex-1"
            >
              {addMutation.isPending ? <Spinner size="sm" /> : <Plus size={15} />}
              Add to Collection
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}

function ProductResultItem({
  name, brand, imageUrl, badge, onClick,
}: {
  name: string; brand?: string | null; imageUrl?: string | null; badge: string; onClick: () => void;
}) {
  const [imgErr, setImgErr] = useState(false);
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 text-left transition-colors border border-transparent hover:border-gray-100"
    >
      {imageUrl && !imgErr ? (
        <img src={imageUrl} alt={name} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" onError={() => setImgErr(true)} />
      ) : (
        <div className="w-10 h-10 rounded-lg bg-haze-50 flex items-center justify-center flex-shrink-0">
          <Package size={16} className="text-haze-400" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm text-gray-900 truncate">{name}</p>
        {brand && <p className="text-xs text-gray-400 truncate">{brand}</p>}
      </div>
      <span className="text-xs text-haze-600 bg-haze-50 px-2 py-0.5 rounded-full flex-shrink-0">
        {badge}
      </span>
    </button>
  );
}
