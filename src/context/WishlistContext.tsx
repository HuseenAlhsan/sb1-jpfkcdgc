import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { WishlistItem } from '../types';
import { useAuth } from './AuthContext';

interface WishlistContextType {
  items: WishlistItem[];
  isWishlisted: (productId: string) => boolean;
  toggle: (productId: string) => Promise<void>;
  loading: boolean;
}

const WishlistContext = createContext<WishlistContextType>({
  items: [],
  isWishlisted: () => false,
  toggle: async () => {},
  loading: false,
});

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchWishlist = async () => {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase
      .from('wishlist_items')
      .select('*, products(*, categories(*), product_images(*))')
      .eq('user_id', user.id);
    setItems(data || []);
    setLoading(false);
  };

  useEffect(() => {
    if (user) {
      fetchWishlist();
    } else {
      setItems([]);
    }
  }, [user]);

  const isWishlisted = (productId: string) => items.some(i => i.product_id === productId);

  const toggle = async (productId: string) => {
    if (!user) return;
    if (isWishlisted(productId)) {
      await supabase.from('wishlist_items').delete().eq('user_id', user.id).eq('product_id', productId);
    } else {
      await supabase.from('wishlist_items').insert({ user_id: user.id, product_id: productId });
    }
    await fetchWishlist();
  };

  return (
    <WishlistContext.Provider value={{ items, isWishlisted, toggle, loading }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);
