// ===========================================
// STRIPE CHECKOUT API ROUTE
// ===========================================

import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Product, Coupon } from '@/models';
import { requireAuth, stripe, STRIPE_CONFIG } from '@/lib';
import { checkoutSchema } from '@/lib/validations';
import Stripe from 'stripe';

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    
    const body = await request.json();
    
    // Validate input
    const validationResult = checkoutSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { success: false, errors: validationResult.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    
    const { items, shippingAddress, couponCode } = validationResult.data;
    
    await connectDB();
    
    // Fetch products and validate
    const productIds = items.map((item) => item.productId);
    const products = await Product.find({
      _id: { $in: productIds },
      isActive: true,
      deletedAt: null,
    });
    
    if (products.length !== items.length) {
      return NextResponse.json(
        { success: false, error: 'Some products are not available' },
        { status: 400 }
      );
    }
    
    // Check stock and build line items
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
    let subtotal = 0;
    
    for (const item of items) {
      const product = products.find((p) => p._id.toString() === item.productId);
      if (!product) continue;
      
      if (product.quantity < item.quantity) {
        return NextResponse.json(
          { success: false, error: `Insufficient stock for ${product.name}` },
          { status: 400 }
        );
      }
      
      const unitAmount = Math.round(product.price * 100); // Convert to cents
      subtotal += product.price * item.quantity;
      
      lineItems.push({
        price_data: {
          currency: STRIPE_CONFIG.currency,
          product_data: {
            name: product.name,
            description: product.shortDescription,
            images: product.images.length > 0 ? [product.images[0].url] : undefined,
            metadata: {
              productId: product._id.toString(),
            },
          },
          unit_amount: unitAmount,
        },
        quantity: item.quantity,
      });
    }
    
    // Apply coupon if provided
    let discount = 0;
    let couponId: string | undefined;
    
    if (couponCode) {
      const coupon = await Coupon.findOne({
        code: couponCode.toUpperCase(),
        isActive: true,
        deletedAt: null,
        startDate: { $lte: new Date() },
        endDate: { $gte: new Date() },
      });
      
      if (coupon) {
        if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
          return NextResponse.json(
            { success: false, error: 'Coupon usage limit reached' },
            { status: 400 }
          );
        }
        
        if (coupon.minOrderAmount && subtotal < coupon.minOrderAmount) {
          return NextResponse.json(
            { success: false, error: `Minimum order amount is $${coupon.minOrderAmount}` },
            { status: 400 }
          );
        }
        
        if (coupon.type === 'PERCENTAGE') {
          discount = (subtotal * coupon.value) / 100;
          if (coupon.maxDiscount) {
            discount = Math.min(discount, coupon.maxDiscount);
          }
        } else {
          discount = coupon.value;
        }
        
        couponId = coupon._id.toString();
      }
    }
    
    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: STRIPE_CONFIG.successUrl,
      cancel_url: STRIPE_CONFIG.cancelUrl,
      customer_email: user.email,
      metadata: {
        userId: user.userId,
        couponId: couponId || '',
        discount: discount.toString(),
        shippingAddress: JSON.stringify(shippingAddress),
        items: JSON.stringify(items),
      },
      shipping_options: [
        {
          shipping_rate_data: {
            type: 'fixed_amount',
            fixed_amount: {
              amount: subtotal >= 100 ? 0 : 999, // Free shipping over $100
              currency: STRIPE_CONFIG.currency,
            },
            display_name: subtotal >= 100 ? 'Free Shipping' : 'Standard Shipping',
            delivery_estimate: {
              minimum: { unit: 'business_day', value: 3 },
              maximum: { unit: 'business_day', value: 7 },
            },
          },
        },
      ],
      discounts: discount > 0 ? [{
        coupon: await createStripeCoupon(discount),
      }] : undefined,
    });
    
    return NextResponse.json({
      success: true,
      data: {
        sessionId: session.id,
        url: session.url,
      },
    });
  } catch (error) {
    console.error('Checkout error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}

// Helper to create a one-time Stripe coupon
async function createStripeCoupon(amount: number): Promise<string> {
  const coupon = await stripe.coupons.create({
    amount_off: Math.round(amount * 100),
    currency: STRIPE_CONFIG.currency,
    duration: 'once',
    name: 'Discount',
  });
  return coupon.id;
}
