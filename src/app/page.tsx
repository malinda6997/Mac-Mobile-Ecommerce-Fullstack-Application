// ===========================================
// HOME PAGE
// ===========================================

import {
  HeroSection,
  FeaturedProductsSection,
  CategoriesSection,
  FeaturesSection,
  NewsletterSection,
} from '@/components/sections';

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <FeaturesSection />
      <FeaturedProductsSection />
      <CategoriesSection />
      <NewsletterSection />
    </>
  );
}
