import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Product, Category } from '../types';
import ProductCard from '../components/product/ProductCard';
import { useLanguage } from '../context/LanguageContext';

const PRICE_MAX = 300;
const SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '28', '30', '32', '34'];
const COLOR_OPTIONS = ['Black', 'White', 'Grey', 'Navy', 'Brown', 'Beige', 'Red', 'Blue'];

export default function ProductsPage() {
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const categorySlug = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || 'newest';
  const minPrice = Number(searchParams.get('minPrice') || 0);
  const maxPrice = Number(searchParams.get('maxPrice') || PRICE_MAX);
  const selectedSizes = searchParams.get('sizes')?.split(',').filter(Boolean) || [];
  const selectedColors = searchParams.get('colors')?.split(',').filter(Boolean) || [];

  useEffect(() => {
    supabase.from('categories').select('*').order('display_order').then(({ data }) => {
      setCategories(data || []);
    });
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [searchParams]);

  const fetchProducts = async () => {
    setLoading(true);
    let query = supabase
      .from('products')
      .select('*, categories(*), product_images(*)')
      .eq('is_active', true)
      .gte('price', minPrice)
      .lte('price', maxPrice > 0 ? maxPrice : 999999);

    if (categorySlug) {
      const cat = categories.find(c => c.slug === categorySlug);
      if (cat) query = query.eq('category_id', cat.id);
    }

    if (search) {
      query = query.ilike('name', `%${search}%`);
    }

    if (selectedSizes.length > 0) {
      query = query.overlaps('sizes', selectedSizes);
    }

    if (selectedColors.length > 0) {
      query = query.overlaps('colors', selectedColors);
    }

    if (sort === 'price-asc') query = query.order('price', { ascending: true });
    else if (sort === 'price-desc') query = query.order('price', { ascending: false });
    else if (sort === 'rating') query = query.order('rating_avg', { ascending: false });
    else query = query.order('created_at', { ascending: false });

    const { data } = await query;
    setProducts(data || []);
    setLoading(false);
  };

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  };

  const toggleArrayParam = (key: string, value: string, current: string[]) => {
    const next = current.includes(value) ? current.filter(v => v !== value) : [...current, value];
    setParam(key, next.join(','));
  };

  const clearFilters = () => setSearchParams(new URLSearchParams());

  const hasFilters = categorySlug || search || sort !== 'newest' || minPrice > 0 || maxPrice < PRICE_MAX || selectedSizes.length > 0 || selectedColors.length > 0;

  return (
    <div className="pt-20 min-h-screen bg-white dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {categorySlug ? categories.find(c => c.slug === categorySlug)?.name || t('products.title') : t('products.title')}
            </h1>
            {search && <p className="text-gray-500 dark:text-gray-400 mt-1">Results for "{search}"</p>}
            <p className="text-gray-400 text-sm mt-1">{products.length} products</p>
          </div>
          <div className="flex items-center gap-3">
            {/* Sort */}
            <div className="relative">
              <select
                value={sort}
                onChange={e => setParam('sort', e.target.value)}
                className="appearance-none pl-4 pr-8 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 text-sm focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
              <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>

            {/* Filter Button (mobile) */}
            <button
              onClick={() => setFiltersOpen(!filtersOpen)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm lg:hidden"
            >
              <SlidersHorizontal size={16} /> Filters
            </button>
          </div>
        </div>

        <div className="flex gap-8">
          {/* Sidebar Filters */}
          <aside className={`${filtersOpen ? 'block' : 'hidden'} lg:block w-full lg:w-64 shrink-0`}>
            <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold text-gray-900 dark:text-white">{t('products.filter')}</h3>
                {hasFilters && (
                  <button onClick={clearFilters} className="text-xs text-amber-500 hover:text-amber-600 font-medium flex items-center gap-1">
                    <X size={12} /> Clear
                  </button>
                )}
              </div>

              {/* Category Filter */}
              <div className="mb-6">
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Category</h4>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={!categorySlug}
                      onChange={() => setParam('category', '')}
                      className="accent-amber-500"
                    />
                    <span className="text-sm text-gray-600 dark:text-gray-400">All</span>
                  </label>
                  {categories.map(cat => (
                    <label key={cat.id} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        checked={categorySlug === cat.slug}
                        onChange={() => setParam('category', cat.slug)}
                        className="accent-amber-500"
                      />
                      <span className="text-sm text-gray-600 dark:text-gray-400">{cat.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="mb-6">
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                  Price Range: ${minPrice} – ${maxPrice}
                </h4>
                <input
                  type="range"
                  min={0}
                  max={PRICE_MAX}
                  value={maxPrice}
                  onChange={e => setParam('maxPrice', e.target.value)}
                  className="w-full accent-amber-500"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>$0</span>
                  <span>${PRICE_MAX}+</span>
                </div>
              </div>

              {/* Size Filter */}
              <div className="mb-6">
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Size</h4>
                <div className="flex flex-wrap gap-2">
                  {SIZE_OPTIONS.map(size => (
                    <button
                      key={size}
                      onClick={() => toggleArrayParam('sizes', size, selectedSizes)}
                      className={`px-3 py-1 text-xs rounded-lg border transition-colors ${
                        selectedSizes.includes(size)
                          ? 'bg-amber-500 border-amber-500 text-white'
                          : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-amber-500'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Filter */}
              <div>
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Color</h4>
                <div className="flex flex-wrap gap-2">
                  {COLOR_OPTIONS.map(color => (
                    <button
                      key={color}
                      onClick={() => toggleArrayParam('colors', color, selectedColors)}
                      className={`px-3 py-1 text-xs rounded-lg border transition-colors ${
                        selectedColors.includes(color)
                          ? 'bg-amber-500 border-amber-500 text-white'
                          : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-amber-500'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="flex-1 min-w-0">
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {[...Array(9)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="aspect-[3/4] rounded-2xl bg-gray-200 dark:bg-gray-800" />
                    <div className="mt-3 h-4 bg-gray-200 dark:bg-gray-800 rounded w-1/2" />
                    <div className="mt-2 h-4 bg-gray-200 dark:bg-gray-800 rounded w-3/4" />
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{t('products.noResults')}</h3>
                <p className="text-gray-500 dark:text-gray-400 mb-6">Try adjusting your filters or search terms</p>
                <button onClick={clearFilters} className="px-6 py-2.5 bg-amber-500 text-white rounded-full font-medium hover:bg-amber-600 transition-colors">
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {products.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
