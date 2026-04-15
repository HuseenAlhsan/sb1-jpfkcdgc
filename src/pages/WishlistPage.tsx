import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/product/ProductCard';

export default function WishlistPage() {
  const { user } = useAuth();
  const { items } = useWishlist();

  if (!user) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center bg-white dark:bg-gray-950">
        <div className="text-center">
          <Heart size={64} className="text-gray-200 dark:text-gray-700 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Your Wishlist</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">Sign in to save your favorites</p>
          <Link to="/auth" className="px-8 py-3 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-full transition-colors">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 min-h-screen bg-white dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">My Wishlist</h1>
        <p className="text-gray-400 mb-8">{items.length} item{items.length !== 1 ? 's' : ''} saved</p>

        {items.length === 0 ? (
          <div className="text-center py-20">
            <Heart size={64} className="text-gray-200 dark:text-gray-700 mx-auto mb-6" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Your wishlist is empty</h3>
            <p className="text-gray-400 mb-6">Save items you love by clicking the heart icon</p>
            <Link to="/products" className="px-8 py-3 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-full transition-colors">
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {items.map(item => item.products && <ProductCard key={item.id} product={item.products} />)}
          </div>
        )}
      </div>
    </div>
  );
}
