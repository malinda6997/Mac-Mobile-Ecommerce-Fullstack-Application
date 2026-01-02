// ===========================================
// SINGLE ORDER API ROUTE
// ===========================================

import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Order, AuditLog } from '@/models';
import { requireAuth, requireAdmin, getClientIP, getUserAgent } from '@/lib';
import { updateOrderStatusSchema } from '@/lib/validations';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET - Get single order
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const user = await requireAuth(request);
    const { id } = await params;
    
    await connectDB();
    
    const order = await Order.findById(id)
      .populate('user', 'firstName lastName email')
      .populate('items.product', 'name slug images');
    
    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      );
    }
    
    // Check if user owns the order or is admin
    if (order.user._id.toString() !== user.userId && user.role !== 'ADMIN') {
      return NextResponse.json(
        { success: false, error: 'Access denied' },
        { status: 403 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: { order },
    });
  } catch (error) {
    console.error('Get order error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT - Update order status (Admin only)
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const admin = await requireAdmin(request);
    const { id } = await params;
    
    const body = await request.json();
    
    const validationResult = updateOrderStatusSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { success: false, errors: validationResult.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    
    await connectDB();
    
    const order = await Order.findById(id);
    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      );
    }
    
    const previousStatus = order.status;
    const updateData = validationResult.data;
    
    // Handle status-specific updates
    if (updateData.status === 'CANCELLED') {
      order.cancelledAt = new Date();
    }
    if (updateData.status === 'DELIVERED') {
      order.deliveredAt = new Date();
    }
    
    Object.assign(order, updateData);
    await order.save();
    
    // Create audit log
    await AuditLog.create({
      user: admin.userId,
      action: 'ORDER_STATUS_CHANGE',
      entity: 'Order',
      entityId: id,
      previousData: { status: previousStatus },
      newData: { status: updateData.status },
      ipAddress: getClientIP(request),
      userAgent: getUserAgent(request),
    });
    
    return NextResponse.json({
      success: true,
      data: { order },
      message: 'Order status updated successfully',
    });
  } catch (error) {
    console.error('Update order error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
