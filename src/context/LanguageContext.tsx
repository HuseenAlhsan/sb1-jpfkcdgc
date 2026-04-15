import { createContext, useContext, useState, ReactNode } from 'react';

type Language = 'en' | 'ar';

interface LanguageContextType {
  lang: Language;
  toggleLang: () => void;
  t: (key: string) => string;
  isRTL: boolean;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    'nav.home': 'Home',
    'nav.products': 'Products',
    'nav.men': 'Men',
    'nav.women': 'Women',
    'nav.kids': 'Kids',
    'nav.accessories': 'Accessories',
    'nav.cart': 'Cart',
    'nav.wishlist': 'Wishlist',
    'nav.profile': 'Profile',
    'nav.login': 'Login',
    'nav.logout': 'Logout',
    'nav.admin': 'Admin Panel',
    'home.hero.title': 'Redefine Your Style',
    'home.hero.subtitle': 'Discover premium fashion curated for the modern wardrobe',
    'home.hero.cta': 'Shop Collection',
    'home.featured': 'Featured Products',
    'home.bestsellers': 'Best Sellers',
    'home.categories': 'Shop by Category',
    'home.newsletter.title': 'Join Our World',
    'home.newsletter.subtitle': 'Subscribe for exclusive offers and early access to new arrivals',
    'home.newsletter.placeholder': 'Your email address',
    'home.newsletter.btn': 'Subscribe',
    'products.title': 'All Products',
    'products.filter': 'Filters',
    'products.sort': 'Sort By',
    'products.noResults': 'No products found',
    'cart.title': 'Shopping Cart',
    'cart.empty': 'Your cart is empty',
    'cart.total': 'Total',
    'cart.checkout': 'Proceed to Checkout',
    'cart.continueShopping': 'Continue Shopping',
    'checkout.title': 'Checkout',
    'checkout.billing': 'Billing & Shipping',
    'checkout.payment': 'Payment',
    'checkout.summary': 'Order Summary',
    'checkout.place': 'Place Order',
    'auth.login': 'Sign In',
    'auth.register': 'Create Account',
    'auth.email': 'Email Address',
    'auth.password': 'Password',
    'auth.name': 'Full Name',
    'auth.loginBtn': 'Sign In',
    'auth.registerBtn': 'Create Account',
    'auth.switchRegister': "Don't have an account? Register",
    'auth.switchLogin': 'Already have an account? Sign In',
    'profile.title': 'My Profile',
    'profile.orders': 'My Orders',
    'profile.settings': 'Settings',
    'product.addToCart': 'Add to Cart',
    'product.addToWishlist': 'Add to Wishlist',
    'product.size': 'Select Size',
    'product.color': 'Select Color',
    'product.quantity': 'Quantity',
    'product.reviews': 'Customer Reviews',
    'product.inStock': 'In Stock',
    'product.outOfStock': 'Out of Stock',
    'common.loading': 'Loading...',
    'common.error': 'Something went wrong',
    'common.save': 'Save Changes',
    'common.cancel': 'Cancel',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    'common.search': 'Search products...',
    'admin.dashboard': 'Dashboard',
    'admin.products': 'Products',
    'admin.orders': 'Orders',
    'admin.users': 'Users',
    'admin.analytics': 'Analytics',
  },
  ar: {
    'nav.home': 'الرئيسية',
    'nav.products': 'المنتجات',
    'nav.men': 'رجال',
    'nav.women': 'نساء',
    'nav.kids': 'أطفال',
    'nav.accessories': 'إكسسوارات',
    'nav.cart': 'السلة',
    'nav.wishlist': 'المفضلة',
    'nav.profile': 'الملف الشخصي',
    'nav.login': 'تسجيل الدخول',
    'nav.logout': 'تسجيل الخروج',
    'nav.admin': 'لوحة الإدارة',
    'home.hero.title': 'أعد تعريف أسلوبك',
    'home.hero.subtitle': 'اكتشف أزياء فاخرة مختارة للخزانة العصرية',
    'home.hero.cta': 'تسوق الآن',
    'home.featured': 'منتجات مميزة',
    'home.bestsellers': 'الأكثر مبيعاً',
    'home.categories': 'تسوق حسب الفئة',
    'home.newsletter.title': 'انضم إلى عالمنا',
    'home.newsletter.subtitle': 'اشترك للحصول على عروض حصرية ووصول مبكر للمنتجات الجديدة',
    'home.newsletter.placeholder': 'بريدك الإلكتروني',
    'home.newsletter.btn': 'اشترك',
    'products.title': 'جميع المنتجات',
    'products.filter': 'التصفية',
    'products.sort': 'ترتيب حسب',
    'products.noResults': 'لا توجد منتجات',
    'cart.title': 'سلة التسوق',
    'cart.empty': 'سلتك فارغة',
    'cart.total': 'الإجمالي',
    'cart.checkout': 'إتمام الشراء',
    'cart.continueShopping': 'مواصلة التسوق',
    'checkout.title': 'الدفع',
    'checkout.billing': 'عنوان الفوترة والشحن',
    'checkout.payment': 'الدفع',
    'checkout.summary': 'ملخص الطلب',
    'checkout.place': 'إتمام الطلب',
    'auth.login': 'تسجيل الدخول',
    'auth.register': 'إنشاء حساب',
    'auth.email': 'البريد الإلكتروني',
    'auth.password': 'كلمة المرور',
    'auth.name': 'الاسم الكامل',
    'auth.loginBtn': 'دخول',
    'auth.registerBtn': 'إنشاء حساب',
    'auth.switchRegister': 'ليس لديك حساب؟ سجل الآن',
    'auth.switchLogin': 'لديك حساب؟ سجل الدخول',
    'profile.title': 'ملفي الشخصي',
    'profile.orders': 'طلباتي',
    'profile.settings': 'الإعدادات',
    'product.addToCart': 'أضف إلى السلة',
    'product.addToWishlist': 'أضف للمفضلة',
    'product.size': 'اختر المقاس',
    'product.color': 'اختر اللون',
    'product.quantity': 'الكمية',
    'product.reviews': 'آراء العملاء',
    'product.inStock': 'متوفر',
    'product.outOfStock': 'غير متوفر',
    'common.loading': 'جار التحميل...',
    'common.error': 'حدث خطأ ما',
    'common.save': 'حفظ التغييرات',
    'common.cancel': 'إلغاء',
    'common.delete': 'حذف',
    'common.edit': 'تعديل',
    'common.search': 'ابحث عن منتجات...',
    'admin.dashboard': 'لوحة التحكم',
    'admin.products': 'المنتجات',
    'admin.orders': 'الطلبات',
    'admin.users': 'المستخدمون',
    'admin.analytics': 'التحليلات',
  },
};

const LanguageContext = createContext<LanguageContextType>({
  lang: 'en',
  toggleLang: () => {},
  t: (key) => key,
  isRTL: false,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Language>(() => {
    return (localStorage.getItem('lang') as Language) || 'en';
  });

  const toggleLang = () => {
    const next = lang === 'en' ? 'ar' : 'en';
    setLang(next);
    localStorage.setItem('lang', next);
    document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = next;
  };

  const t = (key: string) => translations[lang][key] || key;
  const isRTL = lang === 'ar';

  return (
    <LanguageContext.Provider value={{ lang, toggleLang, t, isRTL }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
