// ===========================================
// AUTH REFRESH TOKEN API ROUTE
// ===========================================

import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { User } from '@/models';
import { verifyRefreshToken, generateTokens, setAuthCookies } from '@/lib';

export async function POST(request: NextRequest) {
  try {
    const refreshToken = request.cookies.get('refresh_token')?.value;
    
    if (!refreshToken) {
      return NextResponse.json(
        { success: false, error: 'No refresh token provided' },
        { status: 401 }
      );
    }
    
    const payload = verifyRefreshToken(refreshToken);
    if (!payload) {
      return NextResponse.json(
        { success: false, error: 'Invalid refresh token' },
        { status: 401 }
      );
    }
    
    await connectDB();
    
    const user = await User.findById(payload.userId)
      .select('+refreshToken');
    
    if (!user || !user.isActive || user.deletedAt) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 401 }
      );
    }
    
    if (user.refreshToken !== refreshToken) {
      return NextResponse.json(
        { success: false, error: 'Invalid refresh token' },
        { status: 401 }
      );
    }
    
    // Generate new tokens
    const tokens = generateTokens(
      user._id.toString(),
      user.email,
      user.role
    );
    
    // Update refresh token in database
    user.refreshToken = tokens.refreshToken;
    await user.save();
    
    // Set new cookies
    await setAuthCookies(tokens.accessToken, tokens.refreshToken);
    
    return NextResponse.json({
      success: true,
      message: 'Tokens refreshed successfully',
    });
  } catch (error) {
    console.error('Token refresh error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
