// frontend/src/app/page.js
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  Sparkles,
  Wand2,
  Zap,
  Shield,
  ArrowRight,
  Check,
  Stars,
  Palette,
  Layers
} from 'lucide-react';
import Link from 'next/link';
import LoadingSpinner from '@/components/LoadingSpinner';

const styles = {
  container: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8',
  section: 'py-12 sm:py-16 lg:py-20',
  card:
    'rounded-2xl border border-slate-200/70 bg-white/80 backdrop-blur-md shadow-[0_10px_30px_-20px_rgba(15,23,42,0.6)]',
  btnPrimary:
    'inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 font-semibold text-white transition-all hover:bg-slate-800 shadow-[0_14px_28px_-20px_rgba(15,23,42,0.9)]',
  btnSecondary:
    'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 transition-all hover:bg-slate-50'
};

const features = [
  {
    icon: Wand2,
    title: 'Text to image',
    description: 'Turn prompts into vivid visuals with a single click.'
  },
  {
    icon: Sparkles,
    title: 'Enhance and upscale',
    description: 'Boost resolution and clarity without losing detail.'
  },
  {
    icon: Layers,
    title: 'Background removal',
    description: 'Clean cutouts in seconds for product and profile shots.'
  },
  {
    icon: Palette,
    title: 'Format conversion',
    description: 'Convert PNG, JPG, WEBP, and more with zero quality loss.'
  }
];

const steps = [
  {
    title: 'Upload or describe',
    text: 'Drop an image or type a prompt to start.'
  },
  {
    title: 'Pick your tool',
    text: 'Enhance, remove background, resize, or generate.'
  },
  {
    title: 'Download instantly',
    text: 'High-quality results ready in seconds.'
  }
];

const benefits = [
  'No subscription required',
  'Credits never expire',
  'Fast processing with secure storage',
  'Optimized for creators and teams'
];

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-cyan-50 to-amber-50 opacity-80" />
        <div className="absolute -left-24 -top-20 h-64 w-64 rounded-full bg-emerald-200/40 blur-3xl" />
        <div className="absolute right-0 top-40 h-64 w-64 rounded-full bg-cyan-200/40 blur-3xl" />

        <div className={`${styles.container} relative`}>
          <div className="grid grid-cols-1 gap-10 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 shadow-sm">
                <Stars className="h-4 w-4 text-amber-500" />
                Trusted by creators worldwide
              </div>

              <h1 className="mt-6 text-5xl font-bold text-slate-900 sm:text-6xl">
                Build stunning visuals with AI in minutes
              </h1>
              <p className="mt-4 text-lg text-slate-600">
                AI Image Studio brings generation, enhancement, and editing into one
                simple workspace. Designed for speed, clarity, and creative flow.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link href="/register" className={styles.btnPrimary}>
                  Get started free
                  <ArrowRight className="h-5 w-5" />
                </Link>
                <Link href="/login" className={styles.btnSecondary}>
                  Sign in
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap gap-3 text-sm text-slate-600">
                {benefits.map((benefit) => (
                  <div key={benefit} className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 shadow-sm">
                    <Check className="h-4 w-4 text-emerald-600" />
                    {benefit}
                  </div>
                ))}
              </div>
            </div>

            <div className={`${styles.card} relative overflow-hidden p-6`}>
              <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-amber-200/60 blur-2xl" />
              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-semibold text-emerald-700">Live demo</p>
                  <div className="mt-3 h-40 rounded-xl bg-gradient-to-br from-slate-900 to-slate-700 p-4 text-white">
                    <p className="text-xs text-slate-300">Prompt</p>
                    <p className="mt-2 text-sm">
                      A cinematic portrait of a traveler in golden light, 4k detail
                    </p>
                    <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs">
                      <Zap className="h-3 w-3 text-emerald-300" />
                      Rendered in 4.2s
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <p className="text-xs text-slate-500">Enhance</p>
                    <p className="mt-2 text-lg font-semibold text-slate-900">4x upscale</p>
                    <p className="text-xs text-slate-500">Sharper edges</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <p className="text-xs text-slate-500">Remove BG</p>
                    <p className="mt-2 text-lg font-semibold text-slate-900">Clean cutout</p>
                    <p className="text-xs text-slate-500">Instant result</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.container}>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {steps.map((step, idx) => (
              <div key={step.title} className={`${styles.card} p-6`}>
                <div className="text-xs font-semibold text-slate-500">Step {idx + 1}</div>
                <h3 className="mt-2 text-xl font-semibold text-slate-900">{step.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={`${styles.section} bg-slate-200 text-white`}>
        <div className={styles.container}>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-emerald-300">
                Why creators choose us
              </p>
              <h2 className="mt-3 text-3xl text-white font-bold">Everything you need in one studio</h2>
              <p className="mt-3 text-base text-slate-300">
                Powerful tools, fast rendering, and a clean workflow. Create, edit, and
                refine without switching apps.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Shield className="h-10 w-10 text-emerald-300" />
              <div>
                <p className="text-sm text-slate-300">Security first</p>
                <p className="text-lg font-semibold">Encrypted assets</p>
              </div>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="rounded-2xl border border-white/10 bg-white/5 p-6">
                  <div className="inline-flex rounded-xl bg-white/10 p-3">
                    <Icon className="h-6 w-6 text-emerald-300" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-sm text-slate-300">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.container}>
          <div className={`${styles.card} overflow-hidden p-10 text-center`}>
            <h2 className="text-3xl font-bold text-slate-900">Ready to start creating?</h2>
            <p className="mt-3 text-base text-slate-600">
              Join thousands of creators using AI Image Studio to ship visuals faster.
            </p>
            <div className="mt-6 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/register" className={styles.btnPrimary}>
                Start free
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link href="/login" className={styles.btnSecondary}>
                I already have an account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
