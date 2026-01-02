// ===========================================
// SINGLE PRODUCT API ROUTE
// ===========================================

import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Product, AuditLog } from '@/models';
import { requireAdmin, getClientIP, getUserAgent } from '@/lib';
import { updateProductSchema } from '@/lib/validations';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET - Get single product by ID
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    
    await connectDB();
    
    const product = await Product.findOne({
      _id: id,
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
    console.error('Get product error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT - Update product (Admin only)
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const admin = await requireAdmin(request);
    const { id } = await params;
    
    const body = await request.json();
    
    // Validate input
    const validationResult = updateProductSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { success: false, errors: validationResult.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    
    await connectDB();
    
    const existingProduct = await Product.findById(id);
    if (!existingProduct || existingProduct.deletedAt) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }
    
    const previousData = existingProduct.toObject();
    
    const product = await Product.findByIdAndUpdate(
      id,
      validationResult.data,
      { new: true, runValidators: true }
    ).populate('category', 'name slug');
    
    // Create audit log
    await AuditLog.create({
      user: admin.userId,
      action: 'UPDATE',
      entity: 'Product',
      entityId: id,
      previousData: previousData ? JSON.parse(JSON.stringify(previousData)) : undefined,
      newData: validationResult.data,
      ipAddress: getClientIP(request),
      userAgent: getUserAgent(request),
    });
    
    return NextResponse.json({
      success: true,
      data: { product },
      message: 'Product updated successfully',
    });
  } catch (error) {
    console.error('Update product error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE - Soft delete product (Admin only)
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const admin = await requireAdmin(request);
    const { id } = await params;
    
    await connectDB();
    
    const product = await Product.findById(id);
    if (!product || product.deletedAt) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }
    
    // Soft delete
    product.deletedAt = new Date();
    product.isActive = false;
    await product.save();
    
    // Create audit log
    await AuditLog.create({
      user: admin.userId,
      action: 'DELETE',
      entity: 'Product',
      entityId: id,
      previousData: { isActive: true, deletedAt: null },
      newData: { isActive: false, deletedAt: product.deletedAt },
      ipAddress: getClientIP(request),
      userAgent: getUserAgent(request),
    });
    
    return NextResponse.json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    console.error('Delete product error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
