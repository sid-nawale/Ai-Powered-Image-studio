// frontend/src/app/(dashboard)/dashboard/page.jsx
'use client';

import Link from 'next/link';
import {
  Wand2,
  Eraser,
  Sparkles,
  Maximize,
  Crop,
  RefreshCw,
  ArrowRight,
  Plus,
  CreditCard,
  Clock,
  Shield,
  Activity
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useState } from 'react';
import BuyCredits from '@/components/BuyCredits';

const tools = [
  {
    icon: Wand2,
    title: 'Text to Image',
    description: 'Generate stunning images from text prompts using AI models',
    href: '/text-to-image',
    tone: 'from-emerald-50 to-cyan-50',
    iconColor: 'text-emerald-600',
    credits: 5
  },
  {
    icon: Eraser,
    title: 'Remove Background',
    description: 'Remove backgrounds with high precision in seconds',
    href: '/background-removal',
    tone: 'from-amber-50 to-orange-50',
    iconColor: 'text-amber-600',
    credits: 2
  },
  {
    icon: Sparkles,
    title: 'Enhance Image',
    description: 'Upscale and improve image quality up to 4x',
    href: '/enhance',
    tone: 'from-sky-50 to-blue-50',
    iconColor: 'text-sky-600',
    credits: 3
  },
  {
    icon: Maximize,
    title: 'Resize Image',
    description: 'Change dimensions while keeping image quality',
    href: '/resize',
    tone: 'from-rose-50 to-pink-50',
    iconColor: 'text-rose-600',
    credits: 1
  },
  {
    icon: Crop,
    title: 'Crop Image',
    description: 'Crop to your exact framing and aspect ratio',
    href: '/crop',
    tone: 'from-lime-50 to-green-50',
    iconColor: 'text-lime-600',
    credits: 1
  },
  {
    icon: RefreshCw,
    title: 'Convert Format',
    description: 'Convert PNG, JPG, and WEBP instantly',
    href: '/convert',
    tone: 'from-indigo-50 to-slate-50',
    iconColor: 'text-indigo-600',
    credits: 1
  }
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [showBuyCredits, setShowBuyCredits] = useState(false);

  const credits = Number(user?.credits || 0);
  const imagesCreated = user?.imagesCreated ?? 0;

  function handleCreditsUpdated() {
    window.location.reload();
  }

  return (
    <div className="space-y-8 animate-fade-in p-4 md:p-8">
      <div className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white/80 p-6 shadow-[0_16px_40px_-30px_rgba(15,23,42,0.7)] md:p-10">
        <div className="absolute -left-16 -top-12 h-40 w-40 rounded-full bg-emerald-200/40 blur-3xl" />
        <div className="absolute -right-16 bottom-0 h-40 w-40 rounded-full bg-cyan-200/40 blur-3xl" />

        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-600">
              Dashboard
            </p>
            <h1 className="mt-3 text-3xl font-bold text-slate-900 md:text-4xl">
              Welcome back, {user?.name?.split(' ')[0] || 'Creator'}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 md:text-base">
              Pick a tool and start creating. Credits are consumed per operation and
              never expire.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setShowBuyCredits(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-[0_12px_22px_-18px_rgba(15,23,42,0.8)] transition hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" />
              Buy credits
            </button>
            <Link
              href="/payments"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <CreditCard className="h-4 w-4" />
              Payment history
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-3xl bg-slate-950 p-6 text-white shadow-[0_20px_40px_-30px_rgba(15,23,42,0.9)]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-slate-400">Balance</p>
              <p className="mt-2 text-4xl font-bold">{credits}</p>
              <p className="mt-2 text-sm text-slate-300">
                Free credits on signup: 100
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 p-3">
              <Sparkles className="h-7 w-7 text-emerald-300" />
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            <StatTile label="Images created" value={imagesCreated} />
            <StatTile label="Most used" value={user?.mostUsedTool || 'Text to Image'} />
            <StatTile label="Account" value={user?.email || '-'} />
            <StatTile
              label="Member since"
              value={user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}
            />
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200/70 bg-white p-6 shadow-[0_16px_30px_-25px_rgba(15,23,42,0.6)]">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-2.5">
              <Activity className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">Usage today</p>
              <p className="text-xs text-slate-500">Track your recent activity</p>
            </div>
          </div>

          <div className="mt-5 space-y-4 text-sm text-slate-600">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
              <span>Text to Image</span>
              <span className="text-slate-900">5 credits</span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
              <span>Enhance</span>
              <span className="text-slate-900">3 credits</span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
              <span>Background removal</span>
              <span className="text-slate-900">2 credits</span>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-3 text-xs text-slate-500">
            <Clock className="h-4 w-4 text-slate-400" />
            Updated just now
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">AI tools</h2>
            <p className="text-sm text-slate-600">Choose a tool to start a new task.</p>
          </div>
          <Link
            href="/history"
            className="text-sm font-semibold text-emerald-700 hover:text-emerald-800"
          >
            View history
            <ArrowRight className="ml-1 inline-block h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool, idx) => {
            const Icon = tool.icon;
            const enough = credits >= tool.credits;
            return (
              <Link
                key={tool.title}
                href={enough ? tool.href : '/payments'}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_16px_30px_-25px_rgba(15,23,42,0.6)] transition hover:-translate-y-1 hover:shadow-[0_20px_40px_-28px_rgba(15,23,42,0.7)] focus:outline-none focus:ring-2 focus:ring-emerald-200"
                style={{ animationDelay: `${idx * 0.04}s` }}
              >
                <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${tool.tone}`} />
                <div className="flex items-start gap-4">
                  <div className={`rounded-2xl bg-gradient-to-r ${tool.tone} p-3`}>
                    <Icon className={`h-6 w-6 ${tool.iconColor}`} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 group-hover:text-emerald-700 transition-colors">
                      {tool.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">{tool.description}</p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between">
                  <div className="text-sm font-semibold text-emerald-700">Get started</div>
                  <div className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    {tool.credits} credits
                  </div>
                </div>

                {!enough && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-white/80">
                    <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs text-amber-800">
                      Not enough credits
                    </div>
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-cyan-50 p-6">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-white p-3 shadow-sm">
            <Shield className="h-6 w-6 text-emerald-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-900">How credits work</h3>
            <p className="mt-2 text-sm text-slate-600">
              Each operation consumes credits based on complexity. Credits never expire
              and can be topped up anytime.
            </p>
            <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-600">
              <CreditPill value={5} label="Text to Image" />
              <CreditPill value={3} label="Enhancement" />
              <CreditPill value={2} label="Background removal" />
              <CreditPill value={1} label="Resize, Crop, Convert" />
            </div>
          </div>
        </div>
      </div>

      <BuyCredits
        isOpen={showBuyCredits}
        onClose={() => setShowBuyCredits(false)}
        onSuccess={handleCreditsUpdated}
      />
    </div>
  );
}

function StatTile({ label, value }) {
  return (
    <div className="rounded-xl bg-white/10 p-3">
      <p className="text-[11px] uppercase tracking-widest text-slate-300">{label}</p>
      <p className="mt-2 text-sm font-semibold text-white">{value}</p>
    </div>
  );
}

function CreditPill({ value, label }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 shadow-sm">
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-xs font-semibold text-emerald-700">
        {value}
      </span>
      <span>{label}</span>
    </div>
  );
}
