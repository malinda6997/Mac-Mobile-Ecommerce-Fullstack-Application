// ===========================================
// CATEGORIES SECTION
// ===========================================

'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { useCategories } from '@/features/categories/api/use-categories';
import { Skeleton } from '@/components/ui/skeleton';

gsap.registerPlugin(ScrollTrigger);

const categoryImages = [
  '/categories/cases.jpg',
  '/categories/chargers.jpg',
  '/categories/cables.jpg',
  '/categories/audio.jpg',
  '/categories/protection.jpg',
  '/categories/mounts.jpg',
];

export function CategoriesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const { data: categories, isLoading } = useCategories();

  useEffect(() => {
    if (isLoading || !categories) return;

    const ctx = gsap.context(() => {
      // Header animation
      gsap.from(headerRef.current, {
        opacity: 0,
        y: 30,
        duration: 0.8,
        scrollTrigger: {
          trigger: headerRef.current,
          start: 'top 80%',
          toggleActions: 'play none none reverse',
        },
      });

      // Grid items animation with scale
      const gridItems = gridRef.current?.children;
      if (gridItems) {
        gsap.from(gridItems, {
          opacity: 0,
          scale: 0.9,
          duration: 0.5,
          stagger: 0.08,
          scrollTrigger: {
            trigger: gridRef.current,
            start: 'top 75%',
            toggleActions: 'play none none reverse',
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [isLoading, categories]);

  return (
    <section ref={sectionRef} className="py-20">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div ref={headerRef} className="text-center mb-12">
          <p className="text-primary font-medium mb-2">Browse By Category</p>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Shop by Category
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Find exactly what you're looking for with our organized categories
          </p>
        </div>

        {/* Categories Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="aspect-square rounded-xl" />
            ))}
          </div>
        ) : (
          <div
            ref={gridRef}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4"
          >
            {categories?.slice(0, 6).map((category, index) => (
              <Link
                key={String(category._id)}
                href={`/products?category=${category.slug}`}
              >
                <Card className="group overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                  <CardContent className="p-0">
                    <div className="relative aspect-square">
                      <div className="absolute inset-0 bg-linear-to-br from-primary/80 to-purple-600/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10" />
                      <Image
                        src={category.image || categoryImages[index % categoryImages.length]}
                        alt={category.name}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-4 z-20">
                        <h3 className="text-sm md:text-base font-semibold text-center transition-colors text-gray-800 group-hover:text-white">
                          {category.name}
                        </h3>
                        <ArrowRight className="w-4 h-4 mt-2 opacity-0 group-hover:opacity-100 transition-all duration-300 text-white transform translate-y-2 group-hover:translate-y-0" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
