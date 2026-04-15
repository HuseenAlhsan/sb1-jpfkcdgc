import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const { isWishlisted, toggle } = useWishlist();
  const { user } = useAuth();
  const navigate = useNavigate();
  const wishlisted = isWishlisted(product.id);
  const discount = product.compare_price
    ? Math.round(((product.compare_price - product.price) / product.compare_price) * 100)
    : 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart(product, 1, product.sizes[0] || '', product.colors[0] || '');
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) { navigate('/auth'); return; }
    toggle(product.id);
  };

  return (
    <Link to={`/products/${product.slug}`} className="group block">
      <div className="relative overflow-hidden rounded-2xl bg-gray-50 dark:bg-gray-900 aspect-[3/4]">
        <img
          src={product.thumbnail_url}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.is_featured && (
            <span className="px-2 py-0.5 bg-amber-500 text-white text-xs font-semibold rounded-full">Featured</span>
          )}
          {product.is_bestseller && (
            <span className="px-2 py-0.5 bg-gray-900 text-white text-xs font-semibold rounded-full">Bestseller</span>
          )}
          {discount > 0 && (
            <span className="px-2 py-0.5 bg-red-500 text-white text-xs font-semibold rounded-full">-{discount}%</span>
          )}
        </div>

        {/* Wishlist */}
        <button
          onClick={handleWishlist}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
            wishlisted
              ? 'bg-red-500 text-white'
              : 'bg-white/80 dark:bg-gray-800/80 text-gray-600 dark:text-gray-400 opacity-0 group-hover:opacity-100'
          }`}
        >
          <Heart size={14} fill={wishlisted ? 'currentColor' : 'none'} />
        </button>

        {/* Quick Add */}
        <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <button
            onClick={handleQuickAdd}
            className="w-full py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold flex items-center justify-center gap-2 hover:bg-amber-500 dark:hover:bg-amber-500 dark:hover:text-white transition-colors"
          >
            <ShoppingBag size={16} />
            Quick Add
          </button>
        </div>
      </div>

      <div className="mt-3 px-1">
        <p className="text-xs text-amber-600 dark:text-amber-400 font-medium uppercase tracking-wide">
          {(product as { categories?: { name: string } }).categories?.name || 'Fashion'}
        </p>
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mt-0.5 line-clamp-1 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
          {product.name}
        </h3>
        <div className="flex items-center gap-1.5 mt-1">
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map(s => (
              <Star
                key={s}
                size={11}
                className={s <= Math.round(product.rating_avg) ? 'text-amber-400 fill-amber-400' : 'text-gray-300 dark:text-gray-600'}
              />
            ))}
          </div>
          <span className="text-xs text-gray-400">({product.rating_count})</span>
        </div>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-base font-bold text-gray-900 dark:text-white">${product.price.toFixed(2)}</span>
          {product.compare_price && (
            <span className="text-sm text-gray-400 line-through">${product.compare_price.toFixed(2)}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
