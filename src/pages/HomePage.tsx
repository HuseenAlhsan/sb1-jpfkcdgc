import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Product, Category } from '../types';
import ProductCard from '../components/product/ProductCard';
import { useLanguage } from '../context/LanguageContext';

const heroBanners = [
  {
    image: 'https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg?auto=compress&cs=tinysrgb&w=1600',
    tag: 'New Collection 2025',
    title: 'Redefine\nYour Style',
    subtitle: 'Discover premium fashion curated for the modern wardrobe',
    cta: 'Shop Collection',
    href: '/products',
  },
  {
    image: 'https://images.pexels.com/photos/1043474/pexels-photo-1043474.jpeg?auto=compress&cs=tinysrgb&w=1600',
    tag: 'Mens Collection',
    title: 'Bold &\nRefined',
    subtitle: 'Elevate your wardrobe with premium menswear essentials',
    cta: 'Shop Men',
    href: '/products?category=men',
  },
  {
    image: 'https://images.pexels.com/photos/1124468/pexels-photo-1124468.jpeg?auto=compress&cs=tinysrgb&w=1600',
    tag: 'Limited Edition',
    title: 'Luxury\nLeatherwork',
    subtitle: 'Handcrafted jackets and accessories that age beautifully',
    cta: 'Explore Now',
    href: '/products',
  },
];

export default function HomePage() {
  const { t } = useLanguage();
  const [featured, setFeatured] = useState<Product[]>([]);
  const [bestsellers, setBestsellers] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [heroIndex, setHeroIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const [{ data: feat }, { data: best }, { data: cats }] = await Promise.all([
        supabase.from('products').select('*, categories(*), product_images(*)').eq('is_featured', true).eq('is_active', true).limit(8),
        supabase.from('products').select('*, categories(*), product_images(*)').eq('is_bestseller', true).eq('is_active', true).limit(4),
        supabase.from('categories').select('*').order('display_order'),
      ]);
      setFeatured(feat || []);
      setBestsellers(best || []);
      setCategories(cats || []);
      setLoading(false);
    };
    fetchData();

    const timer = setInterval(() => setHeroIndex(i => (i + 1) % heroBanners.length), 5000);
    return () => clearInterval(timer);
  }, []);

  const hero = heroBanners[heroIndex];

  return (
    <div className="overflow-hidden">
      {/* HERO */}
      <section className="relative h-screen min-h-[600px] max-h-[900px]">
        {heroBanners.map((banner, i) => (
          <div
            key={i}
            className={`absolute inset-0 transition-opacity duration-1000 ${i === heroIndex ? 'opacity-100' : 'opacity-0'}`}
          >
            <img src={banner.image} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
          </div>
        ))}

        <div className="relative z-10 h-full flex items-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div className="max-w-2xl">
              <span className="inline-block px-3 py-1 bg-amber-500/20 border border-amber-500/40 rounded-full text-amber-400 text-xs font-semibold uppercase tracking-widest mb-6 animate-fade-in">
                {hero.tag}
              </span>
              <h1 className="text-5xl md:text-7xl font-bold text-white leading-tight mb-6" style={{ whiteSpace: 'pre-line' }}>
                {hero.title}
              </h1>
              <p className="text-lg text-gray-300 mb-8 max-w-lg">{hero.subtitle}</p>
              <div className="flex gap-4">
                <Link
                  to={hero.href}
                  className="inline-flex items-center gap-2 px-8 py-4 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-full transition-all duration-200 hover:shadow-xl hover:shadow-amber-500/30 hover:-translate-y-0.5"
                >
                  {hero.cta} <ArrowRight size={18} />
                </Link>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 px-8 py-4 bg-white/10 hover:bg-white/20 backdrop-blur text-white font-semibold rounded-full border border-white/20 transition-all duration-200"
                >
                  View All
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Hero Controls */}
        <div className="absolute bottom-8 left-0 right-0 z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
            <div className="flex gap-2">
              {heroBanners.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setHeroIndex(i)}
                  className={`h-1 rounded-full transition-all duration-300 ${i === heroIndex ? 'w-8 bg-amber-500' : 'w-2 bg-white/40'}`}
                />
              ))}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setHeroIndex(i => (i - 1 + heroBanners.length) % heroBanners.length)}
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur border border-white/20 flex items-center justify-center text-white transition"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={() => setHeroIndex(i => (i + 1) % heroBanners.length)}
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur border border-white/20 flex items-center justify-center text-white transition"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* STATS BANNER */}
      <section className="bg-gray-950 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { value: '50K+', label: 'Happy Customers' },
              { value: '500+', label: 'Premium Products' },
              { value: '30+', label: 'Countries Shipped' },
              { value: '4.9', label: 'Average Rating' },
            ].map(stat => (
              <div key={stat.label}>
                <div className="text-2xl md:text-3xl font-bold text-amber-400">{stat.value}</div>
                <div className="text-sm text-gray-400 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="py-20 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">{t('home.categories')}</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {categories.map(cat => (
              <Link
                key={cat.id}
                to={`/products?category=${cat.slug}`}
                className="group relative overflow-hidden rounded-2xl aspect-[3/4]"
              >
                <img
                  src={cat.image_url}
                  alt={cat.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <h3 className="text-xl font-bold text-white">{cat.name}</h3>
                  <span className="inline-flex items-center gap-1 text-sm text-amber-400 mt-1 group-hover:gap-2 transition-all">
                    Shop Now <ArrowRight size={14} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-12">
            <div>
              <p className="text-sm font-semibold text-amber-500 uppercase tracking-widest mb-2">Hand Picked</p>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">{t('home.featured')}</h2>
            </div>
            <Link
              to="/products?featured=true"
              className="hidden md:flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-amber-500 dark:hover:text-amber-400 transition-colors"
            >
              View All <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[3/4] rounded-2xl bg-gray-200 dark:bg-gray-800" />
                  <div className="mt-3 h-4 bg-gray-200 dark:bg-gray-800 rounded w-1/2" />
                  <div className="mt-2 h-4 bg-gray-200 dark:bg-gray-800 rounded w-3/4" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {featured.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* PROMO BANNER */}
      <section className="relative py-24 overflow-hidden">
        <img
          src="https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg?auto=compress&cs=tinysrgb&w=1600"
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-gray-950/90 to-gray-950/60" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-amber-400 font-semibold uppercase tracking-widest text-sm mb-4">Special Offer</p>
          <h2 className="text-4xl md:text-6xl font-bold text-white mb-6">Up to 40% Off</h2>
          <p className="text-gray-300 text-lg mb-8 max-w-lg mx-auto">
            Shop our end-of-season sale. Limited time, limited stock. Don't miss out.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-10 py-4 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-full transition-all duration-200 hover:shadow-xl hover:shadow-amber-500/30"
          >
            Shop the Sale <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* BESTSELLERS */}
      <section className="py-20 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-12">
            <div>
              <p className="text-sm font-semibold text-amber-500 uppercase tracking-widest mb-2">Top Picks</p>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">{t('home.bestsellers')}</h2>
            </div>
            <Link to="/products?bestseller=true" className="hidden md:flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-amber-500 transition-colors">
              View All <ArrowRight size={16} />
            </Link>
          </div>

          {!loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {bestsellers.map(product => (
                <div key={product.id} className="flex gap-4 bg-gray-50 dark:bg-gray-900 rounded-2xl p-4 hover:shadow-lg transition-shadow group">
                  <Link to={`/products/${product.slug}`} className="shrink-0 w-24 h-24 rounded-xl overflow-hidden">
                    <img src={product.thumbnail_url} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-amber-500 font-medium">{(product as { categories?: { name: string } }).categories?.name}</p>
                    <Link to={`/products/${product.slug}`}>
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white line-clamp-1 mt-0.5 hover:text-amber-500 transition-colors">
                        {product.name}
                      </h3>
                    </Link>
                    <div className="flex items-center gap-1 mt-1">
                      {[1,2,3,4,5].map(s => (
                        <Star key={s} size={10} className={s <= Math.round(product.rating_avg) ? 'text-amber-400 fill-amber-400' : 'text-gray-300'} />
                      ))}
                      <span className="text-xs text-gray-400 ml-0.5">({product.rating_count})</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-sm font-bold text-gray-900 dark:text-white">${product.price.toFixed(2)}</span>
                      {product.compare_price && <span className="text-xs text-gray-400 line-through">${product.compare_price.toFixed(2)}</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* FEATURES */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { icon: '🚚', title: 'Free Shipping', desc: 'On orders over $75' },
              { icon: '↩️', title: 'Easy Returns', desc: '30-day return policy' },
              { icon: '🔒', title: 'Secure Payment', desc: 'Your data is protected' },
              { icon: '🎁', title: 'Gift Wrapping', desc: 'Available on request' },
            ].map(f => (
              <div key={f.title} className="group">
                <div className="text-4xl mb-3">{f.icon}</div>
                <h4 className="font-semibold text-gray-900 dark:text-white text-sm">{f.title}</h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-20 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold text-amber-500 uppercase tracking-widest mb-2">Happy Customers</p>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">What They Say</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: 'Sarah M.', rating: 5, text: 'Absolutely love the quality! The leather jacket exceeded my expectations. Will definitely shop here again.', avatar: 'S' },
              { name: 'James T.', rating: 5, text: 'Fast shipping, beautiful packaging, and the product looks even better in person. LUXE is my go-to store.', avatar: 'J' },
              { name: 'Aisha K.', rating: 5, text: 'The cashmere turtleneck is incredibly soft and luxurious. Worth every penny. The customer service is top-notch!', avatar: 'A' },
            ].map(review => (
              <div key={review.name} className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-6">
                <div className="flex items-center gap-1 mb-4">
                  {[1,2,3,4,5].map(s => (
                    <Star key={s} size={14} className="text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-4">"{review.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-amber-500 flex items-center justify-center text-white font-bold text-sm">
                    {review.avatar}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white text-sm">{review.name}</p>
                    <p className="text-xs text-gray-400">Verified Buyer</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="py-20 bg-gray-950">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <p className="text-amber-400 font-semibold uppercase tracking-widest text-sm mb-4">Newsletter</p>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">{t('home.newsletter.title')}</h2>
          <p className="text-gray-400 mb-8">{t('home.newsletter.subtitle')}</p>
          <form className="flex gap-3 max-w-md mx-auto" onSubmit={e => e.preventDefault()}>
            <input
              type="email"
              placeholder={t('home.newsletter.placeholder')}
              className="flex-1 px-5 py-3 rounded-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 transition"
            />
            <button type="submit" className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-full transition-colors whitespace-nowrap">
              {t('home.newsletter.btn')}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
