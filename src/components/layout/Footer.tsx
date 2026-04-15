import { Link } from 'react-router-dom';
import { Instagram, Twitter, Facebook, Youtube, Mail, Phone, MapPin } from 'lucide-react';
import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useLanguage } from '../../context/LanguageContext';

export default function Footer() {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [subStatus, setSubStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubStatus('loading');
    const { error } = await supabase.from('newsletter_subscribers').insert({ email });
    if (error) {
      setSubStatus('error');
    } else {
      setSubStatus('success');
      setEmail('');
    }
    setTimeout(() => setSubStatus('idle'), 3000);
  };

  return (
    <footer className="bg-gray-950 text-gray-400 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-gray-800">
          {/* Brand */}
          <div>
            <span className="text-2xl font-bold text-white tracking-tight">LUXE</span>
            <p className="mt-4 text-sm leading-relaxed">
              Premium fashion curated for the modern wardrobe. Quality craftsmanship, timeless style.
            </p>
            <div className="flex gap-4 mt-6">
              {[Instagram, Twitter, Facebook, Youtube].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 rounded-full bg-gray-800 hover:bg-amber-500 flex items-center justify-center transition-colors">
                  <Icon size={16} className="text-white" />
                </a>
              ))}
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="text-white font-semibold mb-4">Shop</h4>
            <ul className="space-y-2 text-sm">
              {[
                { label: 'Men', href: '/products?category=men' },
                { label: 'Women', href: '/products?category=women' },
                { label: 'Kids', href: '/products?category=kids' },
                { label: 'Accessories', href: '/products?category=accessories' },
                { label: 'New Arrivals', href: '/products?sort=newest' },
                { label: 'Sale', href: '/products' },
              ].map(link => (
                <li key={link.href}>
                  <Link to={link.href} className="hover:text-white hover:translate-x-1 transition-all inline-block">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help */}
          <div>
            <h4 className="text-white font-semibold mb-4">Help</h4>
            <ul className="space-y-2 text-sm">
              {['FAQ', 'Shipping & Returns', 'Size Guide', 'Track Order', 'Privacy Policy', 'Terms of Service'].map(item => (
                <li key={item}>
                  <a href="#" className="hover:text-white transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-white font-semibold mb-4">{t('home.newsletter.title')}</h4>
            <p className="text-sm mb-4">{t('home.newsletter.subtitle')}</p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder={t('home.newsletter.placeholder')}
                className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-amber-500 transition"
              />
              <button
                type="submit"
                disabled={subStatus === 'loading'}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
              >
                {subStatus === 'loading' ? '...' : subStatus === 'success' ? '✓' : t('home.newsletter.btn')}
              </button>
            </form>

            <div className="mt-6 space-y-2 text-sm">
              <div className="flex items-center gap-2"><Mail size={14} /><span>support@luxe.com</span></div>
              <div className="flex items-center gap-2"><Phone size={14} /><span>+1 (555) 000-0000</span></div>
              <div className="flex items-center gap-2"><MapPin size={14} /><span>New York, NY 10001</span></div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm">
          <p>© {new Date().getFullYear()} LUXE. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/200px-Visa_Inc._logo.svg.png" alt="Visa" className="h-5 opacity-60" />
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/200px-Mastercard-logo.svg.png" alt="Mastercard" className="h-5 opacity-60" />
            <span className="text-xs opacity-60">PayPal</span>
            <span className="text-xs opacity-60">Apple Pay</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
