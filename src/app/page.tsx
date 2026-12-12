'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { KentekenSearch } from '@/components/kenteken-search';
import { Header } from '@/components/header';
import { Hero3D } from '@/components/hero-3d';
import { Package, Shield, Truck, Wrench, ChevronRight, Star } from 'lucide-react';

const categories = [
  { name: 'Remmen', slug: 'remmen', icon: '⚙️' },
  { name: 'Filters', slug: 'filters', icon: '🔧' },
  { name: 'Banden', slug: 'banden', icon: '🛞' },
  { name: 'Verlichting', slug: 'verlichting', icon: '💡' },
  { name: "Accu's", slug: 'accus', icon: '🔋' },
  { name: 'Olie', slug: 'olie', icon: '🛢️' },
  { name: 'Ruitenwissers', slug: 'ruitenwissers', icon: '🌧️' },
  { name: 'Airco', slug: 'airco', icon: '❄️' },
];

const features = [
  { icon: Package, title: 'Ruim assortiment', desc: 'A-merken en budget alternatieven voor vrijwel elk merk.' },
  { icon: Shield, title: 'Garantie', desc: '2 jaar garantie op al onze onderdelen en accu\'s.' },
  { icon: Truck, title: 'Snelle levering', desc: 'Besteld voor 17:00, morgen in huis.' },
  { icon: Wrench, title: 'Kenteken check', desc: 'Vul je kenteken in en vind direct passende onderdelen.' },
];

export default function HomePage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const sectionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero entrance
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

      // Scroll reveals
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

      // Category cards stagger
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

  return (
    <div ref={heroRef} className="min-h-screen flex flex-col bg-black text-white overflow-hidden">
      <Header />

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center pt-20">
        {/* Background effects */}
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-900 via-black to-black" />
        <div className="absolute inset-0 carbon-pattern opacity-30" />
        <Hero3D />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-[#c8102e]/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[400px] bg-[#c8102e]/5 rounded-full blur-[100px]" />

        <div className="relative z-10 container mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#c8102e]/30 bg-[#c8102e]/10 text-[#c8102e] text-sm font-medium mb-8">
            <span className="w-2 h-2 rounded-full bg-[#c8102e] animate-pulse" />
            Auto-onderdelen & banden
          </div>

          <h1
            ref={titleRef}
            className="text-5xl md:text-7xl lg:text-8xl font-bold mb-6 tracking-tight perspective-1000"
          >
            <span className="hero-word inline-block">Vind</span>{' '}
            <span className="hero-word inline-block text-[#c8102e] text-glow">onderdelen</span>
            <br />
            <span className="hero-word inline-block">voor jouw</span>{' '}
            <span className="hero-word inline-block">auto</span>
          </h1>

          <p
            ref={subtitleRef}
            className="text-lg md:text-xl text-zinc-400 mb-10 max-w-2xl mx-auto"
          >
            Zoek op kenteken, artikelnummer of categorie. Snelle levering van A-merk en budget auto-onderdelen.
          </p>

          <KentekenSearch variant="hero" />

          <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-zinc-500">
            <span className="flex items-center gap-2">
              <Star className="w-4 h-4 text-[#fbbf24]" /> 4.9/5 klantbeoordeling
            </span>
            <span className="w-1 h-1 rounded-full bg-zinc-700" />
            <span>Gratis verzending vanaf €75</span>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-zinc-500 text-xs">
          <span>Scroll naar beneden</span>
          <div className="w-6 h-10 rounded-full border-2 border-zinc-700 flex justify-center pt-2">
            <div className="w-1 h-2 bg-[#c8102e] rounded-full animate-bounce" />
          </div>
        </div>
      </section>

      {/* Categories */}
      <section ref={sectionsRef} className="relative py-24 bg-zinc-950">
        <div className="container mx-auto px-4">
          <div className="reveal text-center mb-16">
            <p className="text-[#c8102e] text-sm font-semibold uppercase tracking-wider mb-3">Categorieën</p>
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Alles voor je auto</h2>
            <p className="text-zinc-400 max-w-xl mx-auto">
              Van remmen tot ruitenwissers — blader door ons assortiment.
            </p>
          </div>

          <div className="cat-grid grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/categorie/${cat.slug}`}
                className="cat-card group relative p-6 rounded-2xl border border-white/10 bg-white/[0.03] hover:bg-[#c8102e]/10 hover:border-[#c8102e]/30 transition-all duration-300 hover:-translate-y-1"
              >
                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">{cat.icon}</div>
                <h3 className="text-lg font-semibold text-white mb-1 flex items-center gap-2">
                  {cat.name}
                  <ChevronRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-[#c8102e]" />
                </h3>
                <p className="text-sm text-zinc-500">Bekijk assortiment</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="relative py-24 bg-black">
        <div className="container mx-auto px-4">
          <div className="reveal text-center mb-16">
            <p className="text-[#c8102e] text-sm font-semibold uppercase tracking-wider mb-3">Waarom wij?</p>
            <h2 className="text-3xl md:text-5xl font-bold">De garage-ervaring, online</h2>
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
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Klaar om te bestellen?</h2>
            <p className="text-zinc-400 mb-8">
              Vul je kenteken in en ontdek welke onderdelen passen bij jouw auto.
            </p>
            <KentekenSearch variant="compact" />
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 py-12 bg-black">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xl font-bold">
              CarStore<span className="text-[#c8102e]">Parts</span>
            </p>
            <p className="text-sm text-zinc-500">
              © {new Date().getFullYear()} CarStore Parts — onderdeel van CarStore Cuijk
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
