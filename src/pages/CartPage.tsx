import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Tag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function CartPage() {
  const { user } = useAuth();
  const { items, totalItems, totalPrice, updateQuantity, removeFromCart } = useCart();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const shipping = totalPrice >= 75 ? 0 : 9.99;
  const tax = totalPrice * 0.08;
  const orderTotal = totalPrice + shipping + tax;

  if (!user) {
    return (
      <div className="pt-20 min-h-screen bg-white dark:bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag size={64} className="text-gray-200 dark:text-gray-700 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{t('cart.title')}</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">Sign in to view your cart</p>
          <Link to="/auth" className="px-8 py-3 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-full transition-colors">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  if (totalItems === 0) {
    return (
      <div className="pt-20 min-h-screen bg-white dark:bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag size={64} className="text-gray-200 dark:text-gray-700 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{t('cart.empty')}</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">Looks like you haven't added anything yet</p>
          <Link to="/products" className="px-8 py-3 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-full transition-colors">
            {t('cart.continueShopping')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 min-h-screen bg-white dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{t('cart.title')}</h1>
        <p className="text-gray-400 mb-8">{totalItems} item{totalItems !== 1 ? 's' : ''}</p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {/* Free Shipping Banner */}
            {shipping > 0 && (
              <div className="flex items-center gap-2 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800">
                <Tag size={16} className="text-amber-600" />
                <p className="text-sm text-amber-700 dark:text-amber-400">
                  Add <strong>${(75 - totalPrice).toFixed(2)}</strong> more for free shipping!
                </p>
              </div>
            )}

            {items.map(item => (
              <div
                key={item.id}
                className="flex gap-5 p-5 bg-gray-50 dark:bg-gray-900 rounded-2xl hover:shadow-md transition-shadow"
              >
                <Link to={`/products/${item.products?.slug}`} className="shrink-0 w-24 h-28 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800">
                  <img
                    src={item.products?.thumbnail_url}
                    alt={item.products?.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link to={`/products/${item.products?.slug}`}>
                        <h3 className="font-semibold text-gray-900 dark:text-white hover:text-amber-500 transition-colors truncate">
                          {item.products?.name}
                        </h3>
                      </Link>
                      <div className="flex gap-3 mt-1 text-xs text-gray-500 dark:text-gray-400">
                        {item.size && <span>Size: {item.size}</span>}
                        {item.color && <span>Color: {item.color}</span>}
                      </div>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-gray-400 hover:text-red-500 transition-colors shrink-0 p-1"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-2 border border-gray-200 dark:border-gray-700 rounded-xl">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-amber-500 transition-colors"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="text-sm font-semibold text-gray-900 dark:text-white w-6 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-amber-500 transition-colors"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900 dark:text-white">
                        ${((item.products?.price || 0) * item.quantity).toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-400">${item.products?.price.toFixed(2)} each</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <Link
              to="/products"
              className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-amber-500 transition-colors"
            >
              ← {t('cart.continueShopping')}
            </Link>
          </div>

          {/* Order Summary */}
          <div className="lg:sticky lg:top-24 h-fit">
            <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-6">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Order Summary</h2>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                  <span>Subtotal ({totalItems} items)</span>
                  <span>${totalPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? 'text-green-500 font-medium' : ''}>
                    {shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                  <span>Tax (8%)</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <div className="border-t border-gray-200 dark:border-gray-700 pt-3 flex justify-between text-base font-bold text-gray-900 dark:text-white">
                  <span>{t('cart.total')}</span>
                  <span>${orderTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Promo Code */}
              <div className="flex gap-2 mb-6">
                <input
                  type="text"
                  placeholder="Promo code"
                  className="flex-1 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-amber-500 transition"
                />
                <button className="px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-medium rounded-lg hover:bg-amber-500 transition-colors">
                  Apply
                </button>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="w-full py-4 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-amber-500/30 flex items-center justify-center gap-2"
              >
                {t('cart.checkout')} <ArrowRight size={18} />
              </button>

              <div className="flex items-center justify-center gap-4 mt-4">
                <span className="text-xs text-gray-400">Secured by</span>
                <span className="text-xs text-gray-400 font-semibold">SSL Encryption</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
