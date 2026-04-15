import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CreditCard, Check, ChevronRight, Lock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

type Step = 'shipping' | 'payment' | 'confirmation';

const INITIAL_FORM = {
  full_name: '', email: '', phone: '',
  address_line1: '', address_line2: '',
  city: '', state: '', zip: '', country: 'US',
  card_number: '', card_expiry: '', card_cvv: '', card_name: '',
};

export default function CheckoutPage() {
  const { user, profile } = useAuth();
  const { items, totalPrice, clearCart } = useCart();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>('shipping');
  const [form, setForm] = useState({
    ...INITIAL_FORM,
    full_name: profile?.full_name || '',
    email: user?.email || '',
    phone: profile?.phone || '',
    address_line1: profile?.address_line1 || '',
    city: profile?.city || '',
    state: profile?.state || '',
    zip: profile?.zip || '',
    country: profile?.country || 'US',
  });
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const shipping = totalPrice >= 75 ? 0 : 9.99;
  const tax = totalPrice * 0.08;
  const orderTotal = totalPrice + shipping + tax;

  const setField = (key: string, value: string) => {
    setForm(f => ({ ...f, [key]: value }));
    setErrors(e => ({ ...e, [key]: '' }));
  };

  const validateShipping = () => {
    const errs: Record<string, string> = {};
    if (!form.full_name) errs.full_name = 'Required';
    if (!form.email) errs.email = 'Required';
    if (!form.address_line1) errs.address_line1 = 'Required';
    if (!form.city) errs.city = 'Required';
    if (!form.zip) errs.zip = 'Required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const placeOrder = async () => {
    if (!user || items.length === 0) return;
    setLoading(true);
    const { data: order, error } = await supabase.from('orders').insert({
      user_id: user.id,
      status: 'processing',
      total_amount: orderTotal,
      subtotal: totalPrice,
      shipping_cost: shipping,
      tax_amount: tax,
      full_name: form.full_name,
      email: form.email,
      phone: form.phone,
      address_line1: form.address_line1,
      address_line2: form.address_line2,
      city: form.city,
      state: form.state,
      zip: form.zip,
      country: form.country,
      payment_method: 'card',
      payment_status: 'paid',
    }).select().single();

    if (!error && order) {
      await supabase.from('order_items').insert(
        items.map(item => ({
          order_id: order.id,
          product_id: item.product_id,
          product_name: item.products?.name || '',
          product_thumbnail: item.products?.thumbnail_url || '',
          price: item.products?.price || 0,
          quantity: item.quantity,
          size: item.size,
          color: item.color,
        }))
      );
      await clearCart();
      setOrderId(order.id);
      setStep('confirmation');
    }
    setLoading(false);
  };

  if (!user) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center bg-white dark:bg-gray-950">
        <div className="text-center">
          <p className="text-gray-500 mb-4">Please sign in to checkout</p>
          <Link to="/auth" className="px-6 py-3 bg-amber-500 text-white rounded-full font-semibold hover:bg-amber-600 transition">Sign In</Link>
        </div>
      </div>
    );
  }

  if (step === 'confirmation') {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center bg-white dark:bg-gray-950">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check size={36} className="text-green-500" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">Order Confirmed!</h1>
          <p className="text-gray-500 dark:text-gray-400 mb-2">Thank you for your purchase, {form.full_name.split(' ')[0]}!</p>
          <p className="text-sm text-gray-400 mb-8">
            Order ID: <span className="font-mono text-amber-500">{orderId.slice(0, 8).toUpperCase()}</span>
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">
            A confirmation email has been sent to <strong>{form.email}</strong>.
            Estimated delivery: 3–5 business days.
          </p>
          <div className="flex gap-3 justify-center">
            <Link to="/profile" className="px-6 py-3 border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-full font-semibold hover:border-amber-500 transition">
              View Orders
            </Link>
            <Link to="/" className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-full font-semibold transition-colors">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const InputField = ({ label, name, type = 'text', placeholder = '', half = false }: { label: string; name: string; type?: string; placeholder?: string; half?: boolean }) => (
    <div className={half ? 'col-span-1' : 'col-span-2'}>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
      <input
        type={type}
        value={form[name as keyof typeof form]}
        onChange={e => setField(name, e.target.value)}
        placeholder={placeholder}
        className={`w-full px-4 py-2.5 rounded-xl border ${errors[name] ? 'border-red-400' : 'border-gray-200 dark:border-gray-700'} bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:border-amber-500 transition`}
      />
      {errors[name] && <p className="text-xs text-red-400 mt-1">{errors[name]}</p>}
    </div>
  );

  return (
    <div className="pt-20 min-h-screen bg-white dark:bg-gray-950">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">{t('checkout.title')}</h1>

        {/* Progress Steps */}
        <div className="flex items-center gap-2 mb-10">
          {(['shipping', 'payment'] as const).map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`flex items-center gap-2 ${step === s ? 'text-amber-500' : step === 'payment' && s === 'shipping' ? 'text-green-500' : 'text-gray-400'}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold border-2 ${step === s ? 'border-amber-500 bg-amber-500 text-white' : step === 'payment' && s === 'shipping' ? 'border-green-500 bg-green-500 text-white' : 'border-gray-300 dark:border-gray-600'}`}>
                  {step === 'payment' && s === 'shipping' ? <Check size={14} /> : i + 1}
                </div>
                <span className="text-sm font-medium capitalize">{s}</span>
              </div>
              {i < 1 && <ChevronRight size={16} className="text-gray-300" />}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2">
            {step === 'shipping' && (
              <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">{t('checkout.billing')}</h2>
                <div className="grid grid-cols-2 gap-4">
                  <InputField label="Full Name *" name="full_name" />
                  <InputField label="Email *" name="email" type="email" />
                  <InputField label="Phone" name="phone" type="tel" />
                  <InputField label="Country" name="country" />
                  <InputField label="Address *" name="address_line1" placeholder="Street address" />
                  <InputField label="Apt, Suite, etc." name="address_line2" placeholder="Optional" />
                  <InputField label="City *" name="city" half />
                  <InputField label="State/Province" name="state" half />
                  <InputField label="ZIP / Postal Code *" name="zip" half />
                </div>
                <button
                  onClick={() => validateShipping() && setStep('payment')}
                  className="mt-6 w-full py-4 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  Continue to Payment <ChevronRight size={18} />
                </button>
              </div>
            )}

            {step === 'payment' && (
              <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-6">
                  <Lock size={16} className="text-green-500" />
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Secure {t('checkout.payment')}</h2>
                </div>

                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 mb-6">
                  <p className="text-sm text-amber-700 dark:text-amber-400">
                    This is a demo. Use <strong>4242 4242 4242 4242</strong> as card number with any future expiry and CVV.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <InputField label="Cardholder Name" name="card_name" />
                  <InputField label="Card Number" name="card_number" placeholder="4242 4242 4242 4242" />
                  <InputField label="Expiry Date" name="card_expiry" placeholder="MM/YY" half />
                  <InputField label="CVV" name="card_cvv" placeholder="123" half />
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => setStep('shipping')}
                    className="flex-1 py-4 border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:border-amber-500 transition"
                  >
                    Back
                  </button>
                  <button
                    onClick={placeOrder}
                    disabled={loading}
                    className="flex-1 py-4 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2"><span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> Processing...</span>
                    ) : (
                      <><Lock size={16} /> {t('checkout.place')} – ${orderTotal.toFixed(2)}</>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="h-fit bg-gray-50 dark:bg-gray-900 rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{t('checkout.summary')}</h2>
            <div className="space-y-3 mb-6 max-h-60 overflow-y-auto">
              {items.map(item => (
                <div key={item.id} className="flex gap-3">
                  <div className="relative shrink-0 w-14 h-16 rounded-lg overflow-hidden">
                    <img src={item.products?.thumbnail_url} alt={item.products?.name} className="w-full h-full object-cover" />
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-amber-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{item.products?.name}</p>
                    <p className="text-xs text-gray-400">{item.size} {item.color}</p>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">${((item.products?.price || 0) * item.quantity).toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-2">
              <div className="flex justify-between text-sm text-gray-500"><span>Subtotal</span><span>${totalPrice.toFixed(2)}</span></div>
              <div className="flex justify-between text-sm text-gray-500"><span>Shipping</span><span>{shipping === 0 ? <span className="text-green-500">Free</span> : `$${shipping.toFixed(2)}`}</span></div>
              <div className="flex justify-between text-sm text-gray-500"><span>Tax</span><span>${tax.toFixed(2)}</span></div>
              <div className="flex justify-between text-base font-bold text-gray-900 dark:text-white pt-2 border-t border-gray-200 dark:border-gray-700">
                <span>Total</span><span>${orderTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
