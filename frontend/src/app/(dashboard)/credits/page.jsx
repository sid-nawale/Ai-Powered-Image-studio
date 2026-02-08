// frontend/src/app/(dashboard)/credits/page.jsx
'use client';

import { useState, useEffect } from 'react';
import {
  CreditCard,
  Zap,
  Check,
  Sparkles,
  TrendingUp,
  Clock,
  Shield,
  ArrowRight,
  Wallet
} from 'lucide-react';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';

const styles = {
  card: 'rounded-2xl border border-slate-200/70 bg-white/80 backdrop-blur-md shadow-[0_10px_30px_-20px_rgba(15,23,42,0.6)]',
  badge: 'inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold',
  btnPrimary:
    'inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 font-semibold text-white transition-all hover:bg-slate-800 shadow-[0_12px_22px_-18px_rgba(15,23,42,0.8)] disabled:opacity-50 disabled:cursor-not-allowed',
  btnSecondary:
    'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 transition-all hover:bg-slate-50'
};

const formatRs = (amountPaise) => `Rs. ${(amountPaise / 100).toFixed(0)}`;
const formatRsPrecise = (amountPaise) => `Rs. ${(amountPaise / 100).toFixed(2)}`;

export default function CreditsPage() {
  const { user } = useAuth();
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(null);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchPackagesAndStats();
  }, []);

  const fetchPackagesAndStats = async () => {
    try {
      const [packagesRes, statsRes] = await Promise.all([
        api.get('/payments/packages'),
        api.get('/payments/stats').catch(() => ({ data: { data: null } }))
      ]);

      setPackages(packagesRes.data.data.packages || []);
      setStats(statsRes.data.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (packageId) => {
    setPurchasing(packageId);

    try {
      // Create order
      const orderRes = await api.post('/payments/create-order', { packageId });
      const { orderId, amount, currency, razorpayKeyId, credits, packageName } =
        orderRes.data.data;

      // Load Razorpay script if not already loaded
      if (!window.Razorpay) {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        document.body.appendChild(script);
        await new Promise((resolve) => {
          script.onload = resolve;
        });
      }

      // Open Razorpay checkout
      const options = {
        key: razorpayKeyId,
        amount: amount,
        currency: currency,
        name: 'AI Image Studio',
        description: `${packageName} - ${credits} Credits`,
        order_id: orderId,
        handler: async function(response) {
          try {
            // Verify payment
            const verifyRes = await api.post('/payments/verify', {
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature
            });

            if (verifyRes.data.status === 'success') {
              alert(`Success! ${verifyRes.data.data.creditsAdded} credits added to your account!`);
              window.location.reload();
            }
          } catch (error) {
            console.error('Payment verification failed:', error);
            alert('Payment verification failed. Please contact support.');
          }
        },
        prefill: {
          name: user?.name || '',
          email: user?.email || ''
        },
        theme: {
          color: '#0f172a'
        },
        modal: {
          ondismiss: function() {
            setPurchasing(null);
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error('Purchase failed:', error);
      alert('Failed to create order. Please try again.');
      setPurchasing(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="relative space-y-8 animate-fade-in">
      <div className="pointer-events-none absolute -top-20 left-1/2 h-56 w-[32rem] -translate-x-1/2 rounded-full bg-emerald-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-40 h-64 w-64 rounded-full bg-cyan-200/40 blur-3xl" />

      <div className={`${styles.card} relative overflow-hidden p-8`}>
        <div className="absolute -right-24 -top-24 h-48 w-48 rounded-full bg-amber-200/40 blur-3xl" />
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className={`${styles.badge} bg-emerald-100 text-emerald-800`}>
              <Shield className="h-3.5 w-3.5" />
              Secure payments via Razorpay
            </div>
            <h1 className="mt-4 text-4xl font-bold text-slate-900">Power up with credits</h1>
            <p className="mt-2 text-lg text-slate-600">
              Pick a plan that matches your workflow. Credits never expire and are
              ready instantly after payment.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm text-slate-600">
              <div className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1">
                <Clock className="h-4 w-4 text-slate-500" />
                Instant activation
              </div>
              <div className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1">
                <Wallet className="h-4 w-4 text-slate-500" />
                UPI • Cards • Wallets
              </div>
            </div>
          </div>

          <div className="w-full max-w-sm rounded-2xl border border-slate-200/60 bg-slate-950 p-6 text-white shadow-[0_14px_26px_-20px_rgba(15,23,42,0.9)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-300">Available Credits</p>
                <p className="text-4xl font-bold">{user?.credits || 0}</p>
                <p className="mt-2 text-xs text-slate-400">
                  Use credits across all AI tools
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 p-3">
                <Sparkles className="h-7 w-7 text-emerald-300" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {stats && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className={`${styles.card} p-6`}>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-50 p-2.5">
                <CreditCard className="h-5 w-5 text-emerald-600" />
              </div>
              <p className="text-sm font-semibold text-slate-600">Total Spent</p>
            </div>
            <p className="mt-4 text-2xl font-bold text-slate-900">
              {stats.totalSpentDisplay || formatRsPrecise(0)}
            </p>
          </div>

          <div className={`${styles.card} p-6`}>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-cyan-50 p-2.5">
                <TrendingUp className="h-5 w-5 text-cyan-600" />
              </div>
              <p className="text-sm font-semibold text-slate-600">Credits Purchased</p>
            </div>
            <p className="mt-4 text-2xl font-bold text-slate-900">{stats.totalCreditsPurchased || 0}</p>
          </div>

          <div className={`${styles.card} p-6`}>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-amber-50 p-2.5">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
              <p className="text-sm font-semibold text-slate-600">Transactions</p>
            </div>
            <p className="mt-4 text-2xl font-bold text-slate-900">{stats.totalTransactions || 0}</p>
          </div>
        </div>
      )}

      <div className={`${styles.card} p-8`}>
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Choose your package</h2>
            <p className="text-sm text-slate-600">
              Transparent pricing with instant delivery of credits.
            </p>
          </div>
          <button className={styles.btnSecondary} type="button">
            Compare packages
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {packages.map((pkg, idx) => {
            const perCredit = (pkg.amount / pkg.credits / 100).toFixed(2);
            return (
              <div
                key={pkg.id}
                className={`group relative rounded-2xl border border-slate-200 bg-white p-6 transition-all hover:-translate-y-1 hover:shadow-[0_20px_40px_-30px_rgba(15,23,42,0.7)] ${
                  pkg.popular ? 'ring-2 ring-emerald-400' : ''
                }`}
                style={{ animationDelay: `${idx * 0.08}s` }}
              >
                {pkg.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-3 py-1 text-xs font-semibold text-white shadow-lg">
                      <Zap className="h-3 w-3" />
                      Top pick
                    </span>
                  </div>
                )}

                {pkg.discount > 0 && (
                  <div className="absolute right-4 top-4 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700">
                    {pkg.discount}% OFF
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">{pkg.name}</h3>
                    <p className="mt-1 text-sm text-slate-500">{pkg.description}</p>
                  </div>
                  <div className="rounded-xl bg-slate-100 p-2">
                    <Sparkles className="h-5 w-5 text-emerald-600" />
                  </div>
                </div>

                <div className="mt-5">
                  <div className="flex items-end gap-2">
                    <span className="text-3xl font-bold text-slate-900">{formatRs(pkg.amount)}</span>
                    {pkg.discount > 0 && (
                      <span className="text-sm text-slate-400 line-through">
                        {formatRs((pkg.amount / (100 - pkg.discount)) * 100)}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-slate-500">Rs. {perCredit} per credit</p>
                </div>

                <div className="mt-5 flex items-center gap-2 text-emerald-600">
                  <Sparkles className="h-5 w-5" />
                  <span className="text-2xl font-bold">{pkg.credits}</span>
                  <span className="text-sm text-slate-500">credits</span>
                </div>

                {pkg.savings && (
                  <p className="mt-2 text-sm font-semibold text-emerald-600">
                    Save Rs. {(pkg.savings / 100).toFixed(0)}
                  </p>
                )}

                <div className="mt-6 space-y-2 text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-500" />
                    All AI tools included
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-500" />
                    Credits never expire
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-500" />
                    Priority support
                  </div>
                </div>

                <button
                  onClick={() => handlePurchase(pkg.id)}
                  disabled={purchasing === pkg.id}
                  className={`mt-6 w-full rounded-xl px-5 py-3 text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                    pkg.popular
                      ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-900 shadow-[0_12px_22px_-18px_rgba(16,185,129,0.9)] hover:from-emerald-400 hover:to-cyan-400'
                      : 'bg-slate-900 text-white hover:bg-slate-800'
                  }`}
                >
                  {purchasing === pkg.id ? <LoadingSpinner size="sm" /> : 'Buy credits'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className={`${styles.card} p-6`}>
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-emerald-50 p-3">
              <Shield className="h-6 w-6 text-emerald-600" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">Secure payment</h3>
              <p className="mt-1 text-sm text-slate-600">
                Bank-grade encryption with Razorpay. We never store card details.
              </p>
            </div>
          </div>
        </div>

        <div className={`${styles.card} p-6`}>
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-cyan-50 p-3">
              <Sparkles className="h-6 w-6 text-cyan-600" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">Credits never expire</h3>
              <p className="mt-1 text-sm text-slate-600">
                Use credits whenever you want. No forced subscription and no hidden fees.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className={`${styles.card} border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-cyan-50 p-6`}>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Credit usage guide</h3>
            <p className="text-sm text-slate-600">Plan your workflow with predictable costs.</p>
          </div>
          <div className={`${styles.badge} bg-slate-900 text-white`}>Average cost: 1-5 credits</div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {[
            { name: 'Text to Image', cost: 5 },
            { name: 'Background Removal', cost: 2 },
            { name: 'Enhancement', cost: 3 },
            { name: 'Resize', cost: 1 },
            { name: 'Crop', cost: 1 },
            { name: 'Convert', cost: 1 }
          ].map((tool) => (
            <div key={tool.name} className="rounded-xl border border-slate-200 bg-white p-3 text-center">
              <p className="text-xs text-slate-500">{tool.name}</p>
              <p className="mt-2 text-lg font-bold text-emerald-600">{tool.cost}</p>
              <p className="text-xs text-slate-400">credit{tool.cost > 1 ? 's' : ''}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
