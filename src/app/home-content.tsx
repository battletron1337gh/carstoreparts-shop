'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { KentekenSearch } from '@/components/kenteken-search';
import { SearchBar } from '@/components/search-bar';
import { Header } from '@/components/header';
import { Hero3D } from '@/components/hero-3d';
import { useLanguage } from '@/lib/language-context';
import { Category } from '@/types/database';
import { Package, Shield, Truck, Wrench, ChevronRight, Star } from 'lucide-react';

const categoryIcons: Record<string, string> = {
  remmen: '⚙️',
  filters: '🔧',
  banden: '🛞',
  verlichting: '💡',
  accus: '🔋',
  olie: '🛢️',
  ruitenwissers: '🌧️',
  airco: '❄️',
};

interface HomeContentProps {
  categories: Category[];
}

export default function HomeContent({ categories }: HomeContentProps) {
  const { t } = useLanguage();
  const heroRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-word',
        { y: 80, opacity: 0, rotateX: 20 },
        {
          y: 0,
          opacity: 1,
          rotateX: 0,
          duration: 1,
          stagger: 0.12,
          ease: 'power3.out',
          delay: 0.2,
        }
      );

      gsap.fromTo(
        subtitleRef.current,
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', delay: 0.8 }
      );

      gsap.utils.toArray<HTMLElement>('.reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 85%',
              toggleActions: 'play none none none',
            },
          }
        );
      });

      gsap.fromTo(
        '.cat-card',
        { y: 50, opacity: 0, scale: 0.95 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.6,
          stagger: 0.06,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.cat-grid',
            start: 'top 80%',
          },
        }
      );
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const features = [
    { icon: Package, title: t('feature.assortment'), desc: t('feature.assortment.desc') },
    { icon: Shield, title: t('feature.warranty'), desc: t('feature.warranty.desc') },
    { icon: Truck, title: t('feature.delivery'), desc: t('feature.delivery.desc') },
    { icon: Wrench, title: t('feature.license'), desc: t('feature.license.desc') },
  ];

  return (
    <div ref={heroRef} className="min-h-screen flex flex-col bg-background text-foreground overflow-hidden">
      <Header />

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center pt-20">
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-900 via-black to-black dark:from-zinc-900 dark:via-black dark:to-black light:from-zinc-100 light:via-white light:to-white" />
        <div className="absolute inset-0 bg-pattern opacity-30" />
        <Hero3D />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-[#c8102e]/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[400px] bg-[#c8102e]/5 rounded-full blur-[100px]" />

        <div className="relative z-10 container mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#c8102e]/30 bg-[#c8102e]/10 text-[#c8102e] text-sm font-medium mb-8">
            <span className="w-2 h-2 rounded-full bg-[#c8102e] animate-pulse" />
            {t('hero.badge')}
          </div>

          <h1
            ref={titleRef}
            className="text-5xl md:text-7xl lg:text-8xl font-bold mb-6 tracking-tight perspective-1000"
          >
            <span className="hero-word inline-block">{t('hero.title1')}</span>{' '}
            <span className="hero-word inline-block text-[#c8102e] text-glow">{t('hero.title2')}</span>
            <br />
            <span className="hero-word inline-block">{t('hero.title3')}</span>{' '}
            <span className="hero-word inline-block">{t('hero.title4')}</span>
          </h1>

          <p
            ref={subtitleRef}
            className="text-lg md:text-xl text-zinc-400 dark:text-zinc-400 light:text-zinc-600 mb-10 max-w-2xl mx-auto"
          >
            {t('hero.subtitle')}
          </p>

          <KentekenSearch variant="hero" />

          <div className="mt-8 max-w-xl mx-auto">
            <SearchBar variant="hero" />
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-zinc-500">
            <span className="flex items-center gap-2">
              <Star className="w-4 h-4 text-[#fbbf24]" /> {t('hero.reviews')}
            </span>
            <span className="w-1 h-1 rounded-full bg-zinc-700" />
            <span>{t('hero.shipping')}</span>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-zinc-500 text-xs">
          <span>{t('hero.scroll')}</span>
          <div className="w-6 h-10 rounded-full border-2 border-zinc-700 flex justify-center pt-2">
            <div className="w-1 h-2 bg-[#c8102e] rounded-full animate-bounce" />
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="relative py-24 bg-zinc-950 dark:bg-zinc-950 light:bg-zinc-50">
        <div className="container mx-auto px-4">
          <div className="reveal text-center mb-16">
            <p className="text-[#c8102e] text-sm font-semibold uppercase tracking-wider mb-3">{t('categories.title')}</p>
            <h2 className="text-3xl md:text-5xl font-bold mb-4">{t('categories.subtitle')}</h2>
          </div>

          <div className="cat-grid grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/categorie/${cat.slug}`}
                className="cat-card group relative p-6 rounded-2xl border border-white/10 bg-white/[0.03] hover:bg-[#c8102e]/10 hover:border-[#c8102e]/30 transition-all duration-300 hover:-translate-y-1"
              >
                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">{categoryIcons[cat.slug] || '📦'}</div>
                <h3 className="text-lg font-semibold text-white mb-1 flex items-center gap-2">
                  {cat.name}
                  <ChevronRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-[#c8102e]" />
                </h3>
                <p className="text-sm text-zinc-500">{t('categories.cta')}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="relative py-24 bg-black dark:bg-black light:bg-white">
        <div className="container mx-auto px-4">
          <div className="reveal text-center mb-16">
            <p className="text-[#c8102e] text-sm font-semibold uppercase tracking-wider mb-3">{t('features.title')}</p>
            <h2 className="text-3xl md:text-5xl font-bold">{t('features.subtitle')}</h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, i) => (
              <div
                key={i}
                className="reveal p-6 rounded-2xl border border-white/10 bg-white/[0.02] hover:border-[#c8102e]/30 transition-colors"
              >
                <div className="w-12 h-12 rounded-xl bg-[#c8102e]/10 flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-[#c8102e]" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-zinc-400">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-[#c8102e]/20 to-[#c8102e]/5" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="reveal max-w-3xl mx-auto text-center p-12 rounded-3xl border border-[#c8102e]/20 bg-black/50 backdrop-blur-sm">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">{t('cta.title')}</h2>
            <p className="text-zinc-400 mb-8">
              {t('cta.subtitle')}
            </p>
            <KentekenSearch variant="compact" />
            <div className="mt-4 max-w-lg mx-auto">
              <SearchBar variant="compact" />
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 py-12 bg-black dark:bg-black light:bg-white">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xl font-bold">
              CarStore<span className="text-[#c8102e]">Parts</span>
            </p>
            <p className="text-sm text-zinc-500">
              © {new Date().getFullYear()} CarStore Parts — {t('footer.copy')}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
