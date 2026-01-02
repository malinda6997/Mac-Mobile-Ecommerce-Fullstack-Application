// ===========================================
// AUTH ME API ROUTE - Get current user
// ===========================================

import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { User } from '@/models';
import { getAuthUser } from '@/lib';

export async function GET(request: NextRequest) {
  try {
    const { user, error } = await getAuthUser(request);
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: error || 'Unauthorized' },
        { status: 401 }
      );
    }
    
    await connectDB();
    
    const userData = await User.findById(user.userId)
      .select('-refreshToken -passwordResetToken -passwordResetExpires');
    
    if (!userData || !userData.isActive || userData.deletedAt) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: {
        user: {
          id: userData._id,
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          phone: userData.phone,
          avatar: userData.avatar,
          role: userData.role,
          addresses: userData.addresses,
          wishlist: userData.wishlist,
          isVerified: userData.isVerified,
          createdAt: userData.createdAt,
        },
      },
    });
  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
