// components/Navbar.jsx (UPDATED with Buy Credits)
'use client';

import { useAuth } from '@/context/AuthContext';
import { LogOut, Sparkles, Menu, X, CreditCard, Plus } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import BuyCredits from './BuyCredits';

const styles = {
  btnGhost:
    'inline-flex items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-600 transition-all hover:bg-slate-100 hover:text-slate-900',
  btnPrimary:
    'inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-semibold text-white transition-all hover:bg-slate-800 shadow-sm hover:shadow-md'
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showBuyCredits, setShowBuyCredits] = useState(false);

  const handleCreditsUpdated = (data) => {
    // Refresh user data
    window.location.reload();
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/80 backdrop-blur-xl">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-8">
              <Link href="/" className="flex items-center gap-2 group">
                <div className="relative">
                  <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 blur-sm opacity-60 transition-opacity group-hover:opacity-80" />
                  <div className="relative rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 p-2">
                    <Sparkles className="h-5 w-5 text-white" />
                  </div>
                </div>
                <span className="text-xl font-bold text-slate-900">AI Image Studio</span>
              </Link>

              {/* Desktop Navigation */}
              {user && (
                <div className="hidden lg:flex items-center gap-1">
                  <Link
                    href="/dashboard"
                    className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/history"
                    className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                  >
                    History
                  </Link>
                  <Link
                    href="/payments"
                    className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                  >
                    Payments
                  </Link>
                </div>
              )}
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-3">
              {user ? (
                <>
                  {/* Credits Badge with Buy Button */}
                  <div className="hidden sm:flex items-center gap-2">
                    <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5">
                      <CreditCard className="h-4 w-4 text-emerald-600" />
                      <span className="text-sm font-semibold text-emerald-900">
                        {user?.credits ?? 0}
                      </span>
                    </div>
                    <button
                      onClick={() => setShowBuyCredits(true)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-semibold text-white transition-all hover:bg-slate-800"
                      title="Buy Credits"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span className="hidden md:inline">Buy</span>
                    </button>
                  </div>

                  {/* User Info */}
                  <div className="hidden md:flex items-center gap-3 px-3 py-1.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 text-sm font-semibold text-white">
                      {user?.name?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <span className="text-sm font-semibold text-slate-700">{user?.name}</span>
                  </div>

                  {/* Logout Button */}
                  <button onClick={logout} className={styles.btnGhost} type="button">
                    <LogOut className="h-4 w-4" />
                    <span className="hidden sm:inline">Logout</span>
                  </button>

                  {/* Mobile Menu Button */}
                  <button
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="lg:hidden inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                    type="button"
                  >
                    {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <Link href="/login" className={styles.btnGhost}>
                    Sign In
                  </Link>
                  <Link href="/register" className={styles.btnPrimary}>
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && user && (
            <div className="lg:hidden border-t border-slate-200 py-4 animate-slide-up">
              <div className="flex flex-col gap-2">
                <Link
                  href="/dashboard"
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Dashboard
                </Link>
                <Link
                  href="/history"
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  History
                </Link>
                <Link
                  href="/payments"
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Payments
                </Link>

                {/* Mobile Credits */}
                <div className="sm:hidden mt-2 space-y-2">
                  <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2">
                    <CreditCard className="h-4 w-4 text-emerald-600" />
                    <span className="text-sm font-semibold text-emerald-900">
                      {user?.credits ?? 0} Credits
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setShowBuyCredits(true);
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 font-semibold text-white transition-all hover:bg-slate-800"
                  >
                    <Plus className="h-4 w-4" />
                    Buy Credits
                  </button>
                </div>
              </div>
            </div>
          )}
        </nav>
      </header>

      {/* Buy Credits Modal */}
      <BuyCredits
        isOpen={showBuyCredits}
        onClose={() => setShowBuyCredits(false)}
        onSuccess={handleCreditsUpdated}
      />
    </>
  );
}
