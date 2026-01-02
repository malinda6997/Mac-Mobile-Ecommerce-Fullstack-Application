// ===========================================
// ORDERS API ROUTE
// ===========================================

import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Order } from '@/models';
import { requireAuth } from '@/lib';
import { paginationSchema } from '@/lib/validations';

// GET - List user orders
export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    
    const { searchParams } = new URL(request.url);
    const queryParams = Object.fromEntries(searchParams.entries());
    
    const validationResult = paginationSchema.safeParse(queryParams);
    const { page, limit } = validationResult.success 
      ? validationResult.data 
      : { page: 1, limit: 10 };
    
    await connectDB();
    
    const skip = (page - 1) * limit;
    
    const [orders, total] = await Promise.all([
      Order.find({ user: user.userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Order.countDocuments({ user: user.userId }),
    ]);
    
    const totalPages = Math.ceil(total / limit);
    
    return NextResponse.json({
      success: true,
      data: {
        items: orders,
        total,
        page,
        limit,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    console.error('Get orders error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
