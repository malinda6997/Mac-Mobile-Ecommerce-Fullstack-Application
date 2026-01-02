// ===========================================
// STRIPE WEBHOOK API ROUTE
// ===========================================

import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { connectDB } from '@/lib/db';
import { Order, Payment, Product, Coupon, AuditLog } from '@/models';
import { stripe } from '@/lib';
import Stripe from 'stripe';

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const headersList = await headers();
    const signature = headersList.get('stripe-signature');
    
    if (!signature) {
      return NextResponse.json(
        { success: false, error: 'No signature' },
        { status: 400 }
      );
    }
    
    let event: Stripe.Event;
    
    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err) {
      console.error('Webhook signature verification failed:', err);
      return NextResponse.json(
        { success: false, error: 'Invalid signature' },
        { status: 400 }
      );
    }
    
    await connectDB();
    
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutComplete(session);
        break;
      }
      
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        await handlePaymentSuccess(paymentIntent);
        break;
      }
      
      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        await handlePaymentFailed(paymentIntent);
        break;
      }
      
      case 'charge.refunded': {
        const charge = event.data.object as Stripe.Charge;
        await handleRefund(charge);
        break;
      }
      
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }
    
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { success: false, error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}

async function handleCheckoutComplete(session: Stripe.Checkout.Session) {
  const metadata = session.metadata!;
  const userId = metadata.userId;
  const couponId = metadata.couponId;
  const discount = parseFloat(metadata.discount || '0');
  const shippingAddress = JSON.parse(metadata.shippingAddress);
  const items = JSON.parse(metadata.items);
  
  // Fetch product details for order items
  const productIds = items.map((item: { productId: string }) => item.productId);
  const products = await Product.find({ _id: { $in: productIds } });
  
  const orderItems = items.map((item: { productId: string; quantity: number }) => {
    const product = products.find((p) => p._id.toString() === item.productId);
    return {
      product: item.productId,
      name: product?.name || 'Unknown Product',
      price: product?.price || 0,
      quantity: item.quantity,
      image: product?.images[0]?.url || '',
    };
  });
  
  const subtotal = orderItems.reduce(
    (sum: number, item: { price: number; quantity: number }) => sum + item.price * item.quantity,
    0
  );
  const shipping = session.shipping_cost?.amount_total 
    ? session.shipping_cost.amount_total / 100 
    : 0;
  const total = subtotal - discount + shipping;
  
  // Create order
  const order = await Order.create({
    user: userId,
    items: orderItems,
    subtotal,
    discount,
    tax: 0,
    shipping,
    total,
    status: 'CONFIRMED',
    paymentStatus: 'PAID',
    paymentMethod: 'card',
    shippingAddress,
    billingAddress: shippingAddress,
    coupon: couponId || undefined,
  });
  
  // Create payment record
  await Payment.create({
    order: order._id,
    user: userId,
    stripePaymentIntentId: session.payment_intent as string,
    stripeSessionId: session.id,
    amount: total,
    currency: session.currency || 'usd',
    status: 'SUCCEEDED',
    paymentMethod: 'card',
  });
  
  // Update product quantities
  for (const item of items) {
    await Product.findByIdAndUpdate(item.productId, {
      $inc: { quantity: -item.quantity },
    });
  }
  
  // Update coupon usage
  if (couponId) {
    await Coupon.findByIdAndUpdate(couponId, {
      $inc: { usedCount: 1 },
    });
  }
  
  // Create audit log
  await AuditLog.create({
    user: userId,
    action: 'PAYMENT',
    entity: 'Order',
    entityId: order._id,
    newData: { 
      orderNumber: order.orderNumber,
      total,
      paymentIntent: session.payment_intent,
    },
    ipAddress: 'webhook',
    userAgent: 'Stripe Webhook',
  });
  
  console.log(`Order ${order.orderNumber} created successfully`);
}

async function handlePaymentSuccess(paymentIntent: Stripe.PaymentIntent) {
  await Payment.findOneAndUpdate(
    { stripePaymentIntentId: paymentIntent.id },
    { 
      status: 'SUCCEEDED',
      receiptUrl: paymentIntent.latest_charge 
        ? (await stripe.charges.retrieve(paymentIntent.latest_charge as string)).receipt_url
        : undefined,
    }
  );
}

async function handlePaymentFailed(paymentIntent: Stripe.PaymentIntent) {
  const payment = await Payment.findOneAndUpdate(
    { stripePaymentIntentId: paymentIntent.id },
    { status: 'FAILED' }
  );
  
  if (payment) {
    await Order.findByIdAndUpdate(payment.order, {
      paymentStatus: 'FAILED',
      status: 'CANCELLED',
      cancelReason: 'Payment failed',
      cancelledAt: new Date(),
    });
  }
}

async function handleRefund(charge: Stripe.Charge) {
  const payment = await Payment.findOneAndUpdate(
    { stripePaymentIntentId: charge.payment_intent as string },
    {
      status: 'REFUNDED',
      refundId: charge.refunds?.data[0]?.id,
      refundAmount: charge.amount_refunded / 100,
    }
  );
  
  if (payment) {
    await Order.findByIdAndUpdate(payment.order, {
      paymentStatus: 'REFUNDED',
      status: 'REFUNDED',
    });
    
    await AuditLog.create({
      user: payment.user,
      action: 'REFUND',
      entity: 'Payment',
      entityId: payment._id,
      newData: {
        refundAmount: charge.amount_refunded / 100,
        refundId: charge.refunds?.data[0]?.id,
      },
      ipAddress: 'webhook',
      userAgent: 'Stripe Webhook',
    });
  }
}

// Disable body parsing for webhook
export const config = {
  api: {
    bodyParser: false,
  },
};
