// ===========================================
// AUTH LOGOUT API ROUTE
// ===========================================

import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { User, AuditLog } from '@/models';
import { clearAuthCookies, getAuthUser, getClientIP, getUserAgent } from '@/lib';

export async function POST(request: NextRequest) {
  try {
    const { user } = await getAuthUser(request);
    
    if (user) {
      await connectDB();
      
      // Clear refresh token from database
      await User.findByIdAndUpdate(user.userId, { refreshToken: null });
      
      // Create audit log
      await AuditLog.create({
        user: user.userId,
        action: 'LOGOUT',
        entity: 'User',
        entityId: user.userId,
        ipAddress: getClientIP(request),
        userAgent: getUserAgent(request),
      });
    }
    
    // Clear cookies
    await clearAuthCookies();
    
    return NextResponse.json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    console.error('Logout error:', error);
    // Still clear cookies even on error
    await clearAuthCookies();
    
    return NextResponse.json({
      success: true,
      message: 'Logged out',
    });
  }
}
