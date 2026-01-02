// ===========================================
// PRODUCT BY SLUG API ROUTE
// ===========================================

import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Product } from '@/models';

interface RouteParams {
  params: Promise<{ slug: string }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { slug } = await params;
    
    await connectDB();
    
    const product = await Product.findOne({
      slug,
      isActive: true,
      deletedAt: null,
    }).populate('category', 'name slug');
    
    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: { product },
    });
  } catch (error) {
    console.error('Get product by slug error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
