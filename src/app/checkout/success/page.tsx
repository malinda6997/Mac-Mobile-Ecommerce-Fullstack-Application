// ===========================================
// ORDER SUCCESS PAGE
// ===========================================

'use client';

import { useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { gsap } from 'gsap';
import { CheckCircle, Package, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useCartStore } from '@/features/cart/store/cart-store';
import { ROUTES } from '@/config/constants';

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const { clearCart } = useCartStore();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Clear cart on successful order
    clearCart();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      
      tl.from('.success-icon', {
        scale: 0,
        duration: 0.5,
        ease: 'back.out(1.7)',
      })
        .from('.success-title', {
          opacity: 0,
          y: 20,
          duration: 0.4,
        }, '-=0.2')
        .from('.success-message', {
          opacity: 0,
          y: 20,
          duration: 0.4,
        }, '-=0.2')
        .from('.success-card', {
          opacity: 0,
          y: 30,
          duration: 0.4,
        }, '-=0.2')
        .from('.success-actions', {
          opacity: 0,
          y: 20,
          duration: 0.4,
        }, '-=0.2');
    }, containerRef);

    return () => ctx.revert();
  }, [clearCart]);

  return (
    <div ref={containerRef} className="min-h-screen pt-20 flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        {/* Success Icon */}
        <div className="success-icon inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
          <CheckCircle className="w-12 h-12 text-green-600" />
        </div>

        {/* Title */}
        <h1 className="success-title text-3xl font-bold mb-2">
          Order Confirmed!
        </h1>

        {/* Message */}
        <p className="success-message text-muted-foreground mb-8">
          Thank you for your purchase. Your order has been successfully placed
          and is being processed.
        </p>

        {/* Order Details Card */}
        <Card className="success-card mb-8">
          <CardContent className="py-6">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Package className="h-5 w-5 text-primary" />
              <span className="font-medium">What's Next?</span>
            </div>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>• You will receive an order confirmation email shortly</li>
              <li>• We'll notify you when your order ships</li>
              <li>• Track your order status in your account</li>
            </ul>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="success-actions flex flex-col sm:flex-row gap-3 justify-center">
          <Button asChild>
            <Link href={ROUTES.orders}>
              View Orders
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/products">Continue Shopping</Link>
          </Button>
        </div>

        {/* Session ID (for reference) */}
        {sessionId && (
          <p className="mt-8 text-xs text-muted-foreground">
            Reference: {sessionId.slice(0, 20)}...
          </p>
        )}
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen pt-20 flex items-center justify-center">Loading...</div>}>
      <OrderSuccessContent />
    </Suspense>
  );
}
