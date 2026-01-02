// ===========================================
// PRODUCTS API ROUTE - List & Create
// ===========================================

import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Product, AuditLog } from '@/models';
import { requireAdmin, getClientIP, getUserAgent, slugify } from '@/lib';
import { createProductSchema, productQuerySchema } from '@/lib/validations';
import { IProduct } from '@/types';

// GET - List products with filtering, sorting, pagination
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const queryParams = Object.fromEntries(searchParams.entries());
    
    // Validate query params
    const validationResult = productQuerySchema.safeParse(queryParams);
    if (!validationResult.success) {
      return NextResponse.json(
        { success: false, errors: validationResult.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    
    const { page, limit, search, category, minPrice, maxPrice, sort, featured, inStock } = validationResult.data;
    
    await connectDB();
    
    // Build filter query
    interface ProductFilter {
      isActive: boolean;
      deletedAt: null;
      $text?: { $search: string };
      category?: string;
      price?: { $gte?: number; $lte?: number };
      isFeatured?: boolean;
      quantity?: { $gt: number };
    }
    
    const filter: ProductFilter = {
      isActive: true,
      deletedAt: null,
    };
    
    if (search) {
      filter.$text = { $search: search };
    }
    
    if (category) {
      filter.category = category;
    }
    
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined) filter.price.$gte = minPrice;
      if (maxPrice !== undefined) filter.price.$lte = maxPrice;
    }
    
    if (featured) {
      filter.isFeatured = true;
    }
    
    if (inStock) {
      filter.quantity = { $gt: 0 };
    }
    
    // Build sort options
    let sortOption: Record<string, 1 | -1> = { createdAt: -1 };
    switch (sort) {
      case 'oldest':
        sortOption = { createdAt: 1 };
        break;
      case 'price-low':
        sortOption = { price: 1 };
        break;
      case 'price-high':
        sortOption = { price: -1 };
        break;
      case 'name-asc':
        sortOption = { name: 1 };
        break;
      case 'name-desc':
        sortOption = { name: -1 };
        break;
      case 'rating':
        sortOption = { rating: -1 };
        break;
      case 'popular':
        sortOption = { reviewCount: -1 };
        break;
    }
    
    const skip = (page - 1) * limit;
    
    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name slug')
        .sort(sortOption)
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);
    
    const totalPages = Math.ceil(total / limit);
    
    return NextResponse.json({
      success: true,
      data: {
        items: products,
        total,
        page,
        limit,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    console.error('Get products error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Create product (Admin only)
export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin(request);
    
    const body = await request.json();
    
    // Validate input
    const validationResult = createProductSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { success: false, errors: validationResult.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    
    const productData = validationResult.data;
    
    await connectDB();
    
    // Generate slug if not provided
    if (!productData.slug) {
      productData.slug = slugify(productData.name);
    }
    
    // Check for duplicate SKU or slug
    const existing = await Product.findOne({
      $or: [
        { sku: productData.sku },
        { slug: productData.slug },
      ],
    });
    
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Product with this SKU or slug already exists' },
        { status: 409 }
      );
    }
    
    const product = await Product.create(productData);
    
    // Create audit log
    await AuditLog.create({
      user: admin.userId,
      action: 'CREATE',
      entity: 'Product',
      entityId: product._id,
      newData: productData,
      ipAddress: getClientIP(request),
      userAgent: getUserAgent(request),
    });
    
    return NextResponse.json({
      success: true,
      data: { product },
      message: 'Product created successfully',
    }, { status: 201 });
  } catch (error) {
    console.error('Create product error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
