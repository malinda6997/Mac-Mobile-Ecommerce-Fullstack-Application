// ===========================================
// CATEGORIES API ROUTE
// ===========================================

import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Category, AuditLog } from '@/models';
import { requireAdmin, getClientIP, getUserAgent, slugify } from '@/lib';
import { createCategorySchema } from '@/lib/validations';

// GET - List all categories
export async function GET() {
  try {
    await connectDB();
    
    const categories = await Category.find({
      isActive: true,
      deletedAt: null,
    })
      .populate('parent', 'name slug')
      .sort({ sortOrder: 1, name: 1 })
      .lean();
    
    return NextResponse.json({
      success: true,
      data: { categories },
    });
  } catch (error) {
    console.error('Get categories error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Create category (Admin only)
export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin(request);
    
    const body = await request.json();
    
    // Validate input
    const validationResult = createCategorySchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { success: false, errors: validationResult.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    
    const categoryData = validationResult.data;
    
    await connectDB();
    
    // Generate slug if not provided
    if (!categoryData.slug) {
      categoryData.slug = slugify(categoryData.name);
    }
    
    // Check for duplicate slug
    const existing = await Category.findOne({ slug: categoryData.slug });
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Category with this slug already exists' },
        { status: 409 }
      );
    }
    
    // Handle parent as null if not provided
    const createData = {
      ...categoryData,
      parent: categoryData.parent || undefined,
    };
    
    const category = await Category.create(createData);
    
    // Create audit log
    await AuditLog.create({
      user: admin.userId,
      action: 'CREATE',
      entity: 'Category',
      entityId: category._id,
      newData: categoryData,
      ipAddress: getClientIP(request),
      userAgent: getUserAgent(request),
    });
    
    return NextResponse.json({
      success: true,
      data: { category },
      message: 'Category created successfully',
    }, { status: 201 });
  } catch (error) {
    console.error('Create category error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
