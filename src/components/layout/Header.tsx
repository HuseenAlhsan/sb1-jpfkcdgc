import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingBag, Heart, User, Search, Menu, X, Sun, Moon,
  Globe, ChevronDown, LayoutDashboard, LogOut
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';

const categories = [
  { label: 'Men', slug: 'men' },
  { label: 'Women', slug: 'women' },
  { label: 'Kids', slug: 'kids' },
  { label: 'Accessories', slug: 'accessories' },
];

export default function Header() {
  const { user, profile, isAdmin, signOut } = useAuth();
  const { totalItems } = useCart();
  const { items: wishlistItems } = useWishlist();
  const { isDark, toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [catMenuOpen, setCatMenuOpen] = useState(false);

  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setSearchOpen(false);
    }
  };

  const headerBg = isScrolled || !isHome
    ? 'bg-white dark:bg-gray-950 shadow-sm border-b border-gray-100 dark:border-gray-800'
    : 'bg-transparent';

  const textColor = isScrolled || !isHome || isDark
    ? 'text-gray-900 dark:text-white'
    : 'text-white';

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${headerBg}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className={`text-2xl font-bold tracking-tight ${textColor} transition-colors`}>
            LUXE
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            <Link to="/" className={`text-sm font-medium hover:opacity-70 transition-opacity ${textColor}`}>
              {t('nav.home')}
            </Link>
            <div className="relative" onMouseLeave={() => setCatMenuOpen(false)}>
              <button
                onMouseEnter={() => setCatMenuOpen(true)}
                className={`flex items-center gap-1 text-sm font-medium hover:opacity-70 transition-opacity ${textColor}`}
              >
                {t('nav.products')} <ChevronDown size={14} />
              </button>
              {catMenuOpen && (
                <div className="absolute top-full left-0 mt-2 w-48 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-100 dark:border-gray-800 py-2 z-50">
                  <Link to="/products" className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800">
                    All Products
                  </Link>
                  {categories.map(cat => (
                    <Link
                      key={cat.slug}
                      to={`/products?category=${cat.slug}`}
                      className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                    >
                      {cat.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="relative">
              {searchOpen ? (
                <form onSubmit={handleSearch} className="flex items-center gap-2">
                  <input
                    autoFocus
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder={t('common.search')}
                    className="w-48 md:w-64 px-3 py-1.5 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white outline-none focus:border-amber-500 transition"
                  />
                  <button type="button" onClick={() => setSearchOpen(false)} className={`${textColor}`}>
                    <X size={18} />
                  </button>
                </form>
              ) : (
                <button onClick={() => setSearchOpen(true)} className={`p-2 hover:opacity-70 transition-opacity ${textColor}`}>
                  <Search size={20} />
                </button>
              )}
            </div>

            {/* Wishlist */}
            <Link to="/wishlist" className={`relative p-2 hover:opacity-70 transition-opacity ${textColor}`}>
              <Heart size={20} />
              {wishlistItems.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-amber-500 text-white text-xs rounded-full flex items-center justify-center">
                  {wishlistItems.length}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link to="/cart" className={`relative p-2 hover:opacity-70 transition-opacity ${textColor}`}>
              <ShoppingBag size={20} />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-amber-500 text-white text-xs rounded-full flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>

            {/* Theme Toggle */}
            <button onClick={toggleTheme} className={`p-2 hover:opacity-70 transition-opacity ${textColor}`}>
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {/* Language Toggle */}
            <button onClick={toggleLang} className={`p-2 hover:opacity-70 transition-opacity ${textColor} flex items-center gap-1 text-sm font-medium`}>
              <Globe size={16} />
              {lang === 'en' ? 'AR' : 'EN'}
            </button>

            {/* User Menu */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className={`flex items-center gap-2 p-2 hover:opacity-70 transition-opacity ${textColor}`}
                >
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="" className="w-7 h-7 rounded-full object-cover" />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-amber-500 flex items-center justify-center text-white text-xs font-bold">
                      {(profile?.full_name || user.email || 'U')[0].toUpperCase()}
                    </div>
                  )}
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-100 dark:border-gray-800 py-2 z-50">
                    <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-800">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{profile?.full_name || 'User'}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user.email}</p>
                    </div>
                    <Link to="/profile" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800">
                      <User size={14} /> {t('profile.title')}
                    </Link>
                    {isAdmin && (
                      <Link to="/admin" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800">
                        <LayoutDashboard size={14} /> {t('nav.admin')}
                      </Link>
                    )}
                    <button
                      onClick={signOut}
                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-gray-800"
                    >
                      <LogOut size={14} /> {t('nav.logout')}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/auth"
                className={`hidden md:flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-sm font-medium transition-colors`}
              >
                <User size={16} />
                {t('nav.login')}
              </Link>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className={`md:hidden p-2 hover:opacity-70 transition-opacity ${textColor}`}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white dark:bg-gray-950 border-t border-gray-100 dark:border-gray-800">
          <div className="px-4 py-4 space-y-1">
            <Link to="/" className="block py-2 text-sm font-medium text-gray-900 dark:text-white">{t('nav.home')}</Link>
            <Link to="/products" className="block py-2 text-sm font-medium text-gray-900 dark:text-white">{t('nav.products')}</Link>
            {categories.map(cat => (
              <Link key={cat.slug} to={`/products?category=${cat.slug}`} className="block py-2 pl-4 text-sm text-gray-600 dark:text-gray-400">
                {cat.label}
              </Link>
            ))}
            <div className="pt-2 border-t border-gray-100 dark:border-gray-800">
              {user ? (
                <>
                  <Link to="/profile" className="block py-2 text-sm font-medium text-gray-900 dark:text-white">{t('profile.title')}</Link>
                  {isAdmin && <Link to="/admin" className="block py-2 text-sm font-medium text-gray-900 dark:text-white">{t('nav.admin')}</Link>}
                  <button onClick={signOut} className="block py-2 text-sm font-medium text-red-600">{t('nav.logout')}</button>
                </>
              ) : (
                <Link to="/auth" className="block py-2 text-sm font-medium text-amber-600">{t('nav.login')}</Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
