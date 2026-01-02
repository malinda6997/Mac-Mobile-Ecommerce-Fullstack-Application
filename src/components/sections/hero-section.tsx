// ===========================================
// HERO SECTION COMPONENT
// ===========================================

'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { gsap } from 'gsap';
import { ArrowRight, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function HeroSection() {
  const heroRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Initial state
      gsap.set([titleRef.current, subtitleRef.current, ctaRef.current], {
        opacity: 0,
        y: 50,
      });
      gsap.set(imageRef.current, { opacity: 0, scale: 0.9, x: 50 });
      gsap.set(statsRef.current, { opacity: 0, y: 30 });

      // Create timeline
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.to(titleRef.current, { opacity: 1, y: 0, duration: 0.8 })
        .to(subtitleRef.current, { opacity: 1, y: 0, duration: 0.6 }, '-=0.4')
        .to(ctaRef.current, { opacity: 1, y: 0, duration: 0.5 }, '-=0.3')
        .to(imageRef.current, { opacity: 1, scale: 1, x: 0, duration: 1 }, '-=0.6')
        .to(statsRef.current, { opacity: 1, y: 0, duration: 0.5 }, '-=0.4');
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const stats = [
    { value: '50K+', label: 'Happy Customers' },
    { value: '1000+', label: 'Products' },
    { value: '99%', label: 'Satisfaction' },
  ];

  return (
    <section
      ref={heroRef}
      className="relative min-h-screen flex items-center overflow-hidden bg-linear-to-br from-slate-50 via-white to-blue-50"
    >
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-200 h-200 bg-linear-to-r from-primary/5 to-purple-500/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 pt-24 pb-12 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div className="max-w-xl">
            <h1
              ref={titleRef}
              className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6"
            >
              Premium Mobile
              <span className="block text-gradient">Accessories</span>
              For Your Lifestyle
            </h1>

            <p
              ref={subtitleRef}
              className="text-lg text-muted-foreground mb-8 leading-relaxed"
            >
              Discover our curated collection of premium mobile accessories.
              Quality products that enhance your daily tech experience with
              style and functionality.
            </p>

            <div ref={ctaRef} className="flex flex-wrap gap-4 mb-12">
              <Button size="lg" className="group" asChild>
                <Link href="/products">
                  <span className="flex items-center">
                    Shop Now
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="group">
                <Play className="mr-2 h-4 w-4" />
                Watch Video
              </Button>
            </div>

            {/* Stats */}
            <div
              ref={statsRef}
              className="flex items-center gap-8 pt-8 border-t"
            >
              {stats.map((stat) => (
                <div key={stat.label}>
                  <p className="text-2xl md:text-3xl font-bold text-primary">
                    {stat.value}
                  </p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Hero Image */}
          <div ref={imageRef} className="relative">
            <div className="relative aspect-square max-w-lg mx-auto">
              {/* Decorative circles */}
              <div className="absolute inset-0 bg-linear-to-br from-primary/20 to-purple-500/20 rounded-full blur-2xl" />
              <div className="absolute inset-8 bg-linear-to-br from-primary/10 to-purple-500/10 rounded-full" />
              
              {/* Product showcase placeholder */}
              <div className="relative z-10 flex items-center justify-center h-full">
                <div className="w-64 h-64 md:w-80 md:h-80 bg-white rounded-3xl shadow-2xl flex items-center justify-center">
                  <Image
                    src="/placeholder-product.png"
                    alt="Featured Product"
                    width={280}
                    height={280}
                    className="object-contain"
                    priority
                  />
                </div>
              </div>

              {/* Floating badges */}
              <div className="absolute top-10 right-10 bg-white rounded-lg shadow-lg px-4 py-2 animate-bounce">
                <p className="text-sm font-semibold text-primary">New Arrival</p>
              </div>
              <div className="absolute bottom-20 left-0 bg-white rounded-lg shadow-lg px-4 py-2">
                <p className="text-lg font-bold">-30%</p>
                <p className="text-xs text-muted-foreground">Special Offer</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
