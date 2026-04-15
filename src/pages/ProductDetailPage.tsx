import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Heart, Star, ChevronLeft, ChevronRight, Minus, Plus, Check, Truck, RotateCcw, Shield } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Product, Review } from '../types';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/ui/StarRating';
import { useLanguage } from '../context/LanguageContext';

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useLanguage();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { isWishlisted, toggle } = useWishlist();
  const navigate = useNavigate();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [imageIndex, setImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!slug) return;
    fetchProduct();
  }, [slug]);

  const fetchProduct = async () => {
    setLoading(true);
    const { data: prod } = await supabase
      .from('products')
      .select('*, categories(*), product_images(*)')
      .eq('slug', slug)
      .maybeSingle();

    if (!prod) { navigate('/products'); return; }
    setProduct(prod);

    const [{ data: revs }, { data: related }] = await Promise.all([
      supabase
        .from('reviews')
        .select('*, profiles(full_name, avatar_url)')
        .eq('product_id', prod.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('products')
        .select('*, categories(*), product_images(*)')
        .eq('category_id', prod.category_id)
        .neq('id', prod.id)
        .limit(4),
    ]);
    setReviews(revs || []);
    setRelatedProducts(related || []);
    setLoading(false);
  };

  const handleAddToCart = async () => {
    if (!product) return;
    if (product.sizes.length > 0 && !selectedSize) return;
    if (product.colors.length > 0 && !selectedColor) return;
    await addToCart(product, quantity, selectedSize, selectedColor);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2500);
  };

  const handleWishlist = () => {
    if (!user) { navigate('/auth'); return; }
    toggle(product!.id);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !product) return;
    setSubmittingReview(true);
    await supabase.from('reviews').upsert({
      product_id: product.id,
      user_id: user.id,
      rating: reviewForm.rating,
      title: reviewForm.title,
      comment: reviewForm.comment,
    });
    await fetchProduct();
    setReviewForm({ rating: 5, title: '', comment: '' });
    setSubmittingReview(false);
  };

  if (loading) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center bg-white dark:bg-gray-950">
        <div className="animate-spin w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!product) return null;

  const images = product.product_images && product.product_images.length > 0
    ? product.product_images.sort((a, b) => a.display_order - b.display_order)
    : [{ url: product.thumbnail_url, alt: product.name, id: 'main', product_id: product.id, display_order: 0 }];

  const wishlisted = isWishlisted(product.id);
  const discount = product.compare_price
    ? Math.round(((product.compare_price - product.price) / product.compare_price) * 100)
    : 0;

  return (
    <div className="pt-20 min-h-screen bg-white dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-gray-400 mb-8">
          <Link to="/" className="hover:text-amber-500 transition-colors">Home</Link>
          <span>/</span>
          <Link to="/products" className="hover:text-amber-500 transition-colors">Products</Link>
          <span>/</span>
          <Link to={`/products?category=${(product as { categories?: { slug: string } }).categories?.slug}`} className="hover:text-amber-500 transition-colors">
            {(product as { categories?: { name: string } }).categories?.name}
          </Link>
          <span>/</span>
          <span className="text-gray-600 dark:text-gray-300 truncate">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20">
          {/* Image Gallery */}
          <div className="flex gap-4">
            <div className="flex flex-col gap-3 w-20 shrink-0">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  onClick={() => setImageIndex(i)}
                  className={`aspect-square rounded-xl overflow-hidden border-2 transition-colors ${i === imageIndex ? 'border-amber-500' : 'border-transparent'}`}
                >
                  <img src={img.url} alt={img.alt} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
            <div className="relative flex-1 aspect-[3/4] rounded-2xl overflow-hidden bg-gray-50 dark:bg-gray-900">
              <img
                src={images[imageIndex]?.url}
                alt={images[imageIndex]?.alt}
                className="w-full h-full object-cover transition-opacity duration-300"
              />
              {discount > 0 && (
                <div className="absolute top-4 left-4 px-3 py-1 bg-red-500 text-white text-sm font-bold rounded-full">
                  -{discount}%
                </div>
              )}
              {images.length > 1 && (
                <>
                  <button
                    onClick={() => setImageIndex(i => (i - 1 + images.length) % images.length)}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 dark:bg-gray-900/80 backdrop-blur flex items-center justify-center shadow-md hover:bg-white transition"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    onClick={() => setImageIndex(i => (i + 1) % images.length)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 dark:bg-gray-900/80 backdrop-blur flex items-center justify-center shadow-md hover:bg-white transition"
                  >
                    <ChevronRight size={18} />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Product Info */}
          <div>
            <p className="text-sm font-medium text-amber-500 uppercase tracking-widest mb-2">
              {(product as { categories?: { name: string } }).categories?.name}
            </p>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">{product.name}</h1>

            <div className="flex items-center gap-4 mb-6">
              <StarRating rating={product.rating_avg} count={product.rating_count} size={18} />
              <span className="text-sm text-gray-400">
                {product.stock > 0
                  ? <span className="text-green-500 font-medium flex items-center gap-1"><Check size={14} /> {t('product.inStock')}</span>
                  : <span className="text-red-500">{t('product.outOfStock')}</span>
                }
              </span>
            </div>

            <div className="flex items-center gap-3 mb-6">
              <span className="text-4xl font-bold text-gray-900 dark:text-white">${product.price.toFixed(2)}</span>
              {product.compare_price && (
                <>
                  <span className="text-xl text-gray-400 line-through">${product.compare_price.toFixed(2)}</span>
                  <span className="px-2 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm font-semibold rounded">
                    Save {discount}%
                  </span>
                </>
              )}
            </div>

            <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-8">{product.description}</p>

            {/* Size Selector */}
            {product.sizes.length > 0 && (
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-white">{t('product.size')}</h4>
                  <button className="text-xs text-amber-500 hover:underline">Size Guide</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map(size => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium border-2 transition-all ${
                        selectedSize === size
                          ? 'border-amber-500 bg-amber-500 text-white'
                          : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-amber-400'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                {product.sizes.length > 0 && !selectedSize && (
                  <p className="text-xs text-red-400 mt-1">Please select a size</p>
                )}
              </div>
            )}

            {/* Color Selector */}
            {product.colors.length > 0 && (
              <div className="mb-6">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                  {t('product.color')}: <span className="font-normal text-gray-500">{selectedColor}</span>
                </h4>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map(color => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium border-2 transition-all ${
                        selectedColor === color
                          ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400'
                          : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-amber-400'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="mb-8">
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">{t('product.quantity')}</h4>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3 border border-gray-200 dark:border-gray-700 rounded-xl">
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="w-10 h-10 flex items-center justify-center text-gray-600 dark:text-gray-400 hover:text-amber-500 transition"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="text-base font-semibold text-gray-900 dark:text-white w-8 text-center">{quantity}</span>
                  <button
                    onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                    className="w-10 h-10 flex items-center justify-center text-gray-600 dark:text-gray-400 hover:text-amber-500 transition"
                  >
                    <Plus size={16} />
                  </button>
                </div>
                <span className="text-sm text-gray-400">{product.stock} available</span>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex gap-3 mb-8">
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-xl font-semibold text-sm transition-all duration-200 ${
                  addedToCart
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-amber-500 dark:hover:bg-amber-500 dark:hover:text-white hover:shadow-lg hover:-translate-y-0.5'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {addedToCart ? <><Check size={18} /> Added!</> : <><ShoppingBag size={18} /> {t('product.addToCart')}</>}
              </button>
              <button
                onClick={handleWishlist}
                className={`w-14 h-14 rounded-xl border-2 flex items-center justify-center transition-all ${
                  wishlisted
                    ? 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-500'
                    : 'border-gray-200 dark:border-gray-700 text-gray-400 hover:border-red-400 hover:text-red-400'
                }`}
              >
                <Heart size={20} fill={wishlisted ? 'currentColor' : 'none'} />
              </button>
            </div>

            {/* Guarantees */}
            <div className="grid grid-cols-3 gap-4 py-6 border-t border-gray-100 dark:border-gray-800">
              {[
                { icon: Truck, label: 'Free Shipping', sub: 'Over $75' },
                { icon: RotateCcw, label: 'Easy Returns', sub: '30 days' },
                { icon: Shield, label: 'Secure Pay', sub: 'SSL encrypted' },
              ].map(({ icon: Icon, label, sub }) => (
                <div key={label} className="text-center">
                  <div className="w-10 h-10 rounded-full bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center mx-auto mb-2">
                    <Icon size={18} className="text-amber-500" />
                  </div>
                  <p className="text-xs font-semibold text-gray-900 dark:text-white">{label}</p>
                  <p className="text-xs text-gray-400">{sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="border-t border-gray-100 dark:border-gray-800 pt-16 mb-20">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">{t('product.reviews')}</h2>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Rating Summary */}
            <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-6 text-center">
              <div className="text-5xl font-bold text-gray-900 dark:text-white mb-2">{product.rating_avg.toFixed(1)}</div>
              <StarRating rating={product.rating_avg} count={product.rating_count} size={20} />
              <p className="text-sm text-gray-400 mt-2">{product.rating_count} reviews</p>
              {[5,4,3,2,1].map(star => {
                const count = reviews.filter(r => r.rating === star).length;
                const pct = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                return (
                  <div key={star} className="flex items-center gap-2 mt-2">
                    <span className="text-xs text-gray-400 w-4">{star}</span>
                    <div className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-400 rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-xs text-gray-400 w-6">{count}</span>
                  </div>
                );
              })}
            </div>

            {/* Reviews List */}
            <div className="lg:col-span-2 space-y-6">
              {reviews.length === 0 ? (
                <p className="text-gray-400">No reviews yet. Be the first to review!</p>
              ) : (
                reviews.map(review => (
                  <div key={review.id} className="border-b border-gray-100 dark:border-gray-800 pb-6">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-full bg-amber-500 flex items-center justify-center text-white text-sm font-bold shrink-0">
                        {(review.profiles?.full_name || 'A')[0].toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="font-semibold text-gray-900 dark:text-white text-sm">
                            {review.profiles?.full_name || 'Anonymous'}
                          </p>
                          <span className="text-xs text-gray-400">{new Date(review.created_at).toLocaleDateString()}</span>
                        </div>
                        <StarRating rating={review.rating} size={13} />
                        {review.title && <p className="font-medium text-gray-800 dark:text-gray-200 text-sm mt-2">{review.title}</p>}
                        <p className="text-gray-600 dark:text-gray-400 text-sm mt-1 leading-relaxed">{review.comment}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}

              {/* Write Review */}
              {user ? (
                <form onSubmit={handleSubmitReview} className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-6">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Write a Review</h3>
                  <div className="mb-4">
                    <label className="text-sm text-gray-600 dark:text-gray-400 mb-2 block">Rating</label>
                    <div className="flex gap-1">
                      {[1,2,3,4,5].map(s => (
                        <button key={s} type="button" onClick={() => setReviewForm(f => ({ ...f, rating: s }))}>
                          <Star size={24} className={s <= reviewForm.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-300'} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    type="text"
                    placeholder="Review title (optional)"
                    value={reviewForm.title}
                    onChange={e => setReviewForm(f => ({ ...f, title: e.target.value }))}
                    className="w-full mb-3 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:border-amber-500 transition"
                  />
                  <textarea
                    placeholder="Share your experience..."
                    value={reviewForm.comment}
                    onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))}
                    rows={3}
                    className="w-full mb-4 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:border-amber-500 transition resize-none"
                  />
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-medium rounded-xl transition-colors text-sm disabled:opacity-50"
                  >
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              ) : (
                <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-6 text-center">
                  <p className="text-gray-500 dark:text-gray-400 mb-3">Sign in to write a review</p>
                  <Link to="/auth" className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-medium rounded-xl transition-colors text-sm inline-block">
                    Sign In
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="border-t border-gray-100 dark:border-gray-800 pt-16">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">You May Also Like</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {relatedProducts.map(p => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
