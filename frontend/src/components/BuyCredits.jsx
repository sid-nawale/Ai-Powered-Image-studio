// components/BuyCredits.jsx
'use client';

import { useState, useEffect } from 'react';
import { X, Check, Sparkles, CreditCard, Zap, Shield, Wallet } from 'lucide-react';
import api from '@/lib/api';
import LoadingSpinner from '@/components/LoadingSpinner';

const formatRs = (amountPaise) => `Rs. ${(amountPaise / 100).toFixed(0)}`;

const BuyCredits = ({ isOpen, onClose, onSuccess }) => {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(null);

  useEffect(() => {
    if (isOpen) {
      fetchPackages();
    }
  }, [isOpen]);

  const fetchPackages = async () => {
    try {
      const res = await api.get('/payments/packages');
      setPackages(res.data.data.packages || []);
    } catch (error) {
      console.error('Failed to fetch packages', error);
    } finally {
      setLoading(false);
    }
  };

  const loadRazorpayScript = () =>
    new Promise((resolve, reject) => {
      if (window.Razorpay) {
        resolve();
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = resolve;
      script.onerror = reject;
      document.body.appendChild(script);
    });

  const handleBuyCredits = async (pkg) => {
    setProcessing(true);
    setSelectedPackage(pkg.id);

    try {
      const orderRes = await api.post('/payments/create-order', {
        packageId: pkg.id
      });

      const { orderId, amount, currency, razorpayKeyId } = orderRes.data.data;

      await loadRazorpayScript();

      const options = {
        key: razorpayKeyId,
        amount: amount,
        currency: currency,
        name: 'AI Image Studio',
        description: `${pkg.name} - ${pkg.credits} Credits`,
        order_id: orderId,
        handler: async function(response) {
          try {
            const verifyRes = await api.post('/payments/verify', {
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature
            });

            if (verifyRes.data.status === 'success') {
              alert(`Success! ${verifyRes.data.data.creditsAdded} credits added to your account!`);
              onSuccess && onSuccess(verifyRes.data.data);
              onClose();
            }
          } catch (error) {
            alert('Payment verification failed. Please contact support.');
            console.error('Verification error:', error);
          } finally {
            setProcessing(false);
            setSelectedPackage(null);
          }
        },
        modal: {
          ondismiss: function() {
            setProcessing(false);
            setSelectedPackage(null);
          }
        },
        theme: {
          color: '#0f172a'
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      alert('Failed to create order. Please try again.');
      console.error('Order creation error:', error);
      setProcessing(false);
      setSelectedPackage(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200/60 bg-white shadow-[0_30px_80px_-50px_rgba(15,23,42,0.8)]">
          <div className="absolute -left-24 -top-24 h-56 w-56 rounded-full bg-emerald-200/40 blur-3xl" />
          <div className="absolute -right-24 top-16 h-64 w-64 rounded-full bg-cyan-200/40 blur-3xl" />

          <div className="relative flex flex-col gap-6 border-b border-slate-200/70 bg-white/80 px-6 py-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-slate-900 p-3">
                <CreditCard className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Buy credits</h2>
                <p className="text-sm text-slate-600">
                  Instant top-up with secure Razorpay checkout.
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
              disabled={processing}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative grid grid-cols-1 gap-6 px-6 py-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <LoadingSpinner size="lg" />
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {packages.map((pkg, idx) => (
                    <div
                      key={pkg.id}
                      className={`relative rounded-2xl border border-slate-200 bg-white p-6 transition-all hover:-translate-y-1 hover:shadow-[0_18px_40px_-28px_rgba(15,23,42,0.7)] ${
                        pkg.popular ? 'ring-2 ring-emerald-400' : ''
                      }`}
                      style={{ animationDelay: `${idx * 0.08}s` }}
                    >
                      {pkg.popular && (
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                          <div className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-3 py-1 text-xs font-semibold text-white shadow-lg">
                            <Sparkles className="h-3 w-3" />
                            Best value
                          </div>
                        </div>
                      )}

                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-lg font-bold text-slate-900">{pkg.name}</h3>
                          <p className="text-xs text-slate-500">{pkg.description}</p>
                        </div>
                        <div className="rounded-xl bg-emerald-50 p-2">
                          <Sparkles className="h-4 w-4 text-emerald-600" />
                        </div>
                      </div>

                      <div className="mt-4">
                        <div className="flex items-end gap-2">
                          <span className="text-3xl font-bold text-slate-900">{formatRs(pkg.amount)}</span>
                          <span className="text-xs text-slate-500">one-time</span>
                        </div>
                        <p className="mt-2 text-sm text-slate-500">
                          Rs. {(pkg.amount / pkg.credits / 100).toFixed(2)} per credit
                        </p>
                      </div>

                      <div className="mt-4 flex items-center gap-2 text-emerald-600">
                        <Sparkles className="h-4 w-4" />
                        <span className="text-2xl font-bold">{pkg.credits}</span>
                        <span className="text-sm text-slate-500">credits</span>
                      </div>

                      {pkg.discount > 0 && (
                        <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700">
                          <Zap className="h-3 w-3" />
                          Save {pkg.discount}% today
                        </div>
                      )}

                      <div className="mt-5 space-y-2 text-sm text-slate-600">
                        <div className="flex items-center gap-2">
                          <Check className="h-4 w-4 text-emerald-500" />
                          All AI tools included
                        </div>
                        <div className="flex items-center gap-2">
                          <Check className="h-4 w-4 text-emerald-500" />
                          Credits never expire
                        </div>
                      </div>

                      <button
                        onClick={() => handleBuyCredits(pkg)}
                        disabled={processing}
                        className={`mt-5 w-full rounded-xl px-5 py-3 text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                          pkg.popular
                            ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-900 shadow-[0_12px_22px_-18px_rgba(16,185,129,0.9)] hover:from-emerald-400 hover:to-cyan-400'
                            : 'bg-slate-900 text-white hover:bg-slate-800'
                        }`}
                      >
                        {processing && selectedPackage === pkg.id ? <LoadingSpinner size="sm" /> : 'Buy credits'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-950 p-6 text-white shadow-[0_14px_28px_-20px_rgba(15,23,42,0.9)]">
                <p className="text-xs uppercase tracking-widest text-slate-400">Payment assurance</p>
                <h3 className="mt-2 text-lg font-semibold">Safe & secure</h3>
                <p className="mt-2 text-sm text-slate-300">
                  We use Razorpay with bank-grade encryption. We never store your
                  card details on our servers.
                </p>
                <div className="mt-4 flex items-center gap-3 text-xs text-slate-300">
                  <Shield className="h-4 w-4 text-emerald-300" />
                  PCI-DSS compliant
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h4 className="text-sm font-semibold text-slate-900">Accepted methods</h4>
                <p className="mt-2 text-sm text-slate-600">
                  UPI, cards, netbanking, and wallets.
                </p>
                <div className="mt-4 flex items-center gap-3 text-xs text-slate-500">
                  <Wallet className="h-4 w-4 text-cyan-600" />
                  Instant confirmation and credits
                </div>
              </div>

              <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-6">
                <h4 className="text-sm font-semibold text-emerald-900">Need help?</h4>
                <p className="mt-2 text-sm text-emerald-700">
                  If your payment fails, contact support and we will resolve it quickly.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BuyCredits;
