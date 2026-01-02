// ===========================================
// AUTH LOGIN API ROUTE
// ===========================================

import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { User, AuditLog } from '@/models';
import { generateTokens, setAuthCookies } from '@/lib';
import { loginSchema } from '@/lib/validations';
import { getClientIP, getUserAgent } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const validationResult = loginSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { success: false, errors: validationResult.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    
    const { email, password } = validationResult.data;
    
    await connectDB();
    
    // Find user with password
    const user = await User.findOne({ email, isActive: true, deletedAt: null })
      .select('+password');
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password' },
        { status: 401 }
      );
    }
    
    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password' },
        { status: 401 }
      );
    }
    
    // Generate tokens
    const tokens = generateTokens(
      user._id.toString(),
      user.email,
      user.role
    );
    
    // Save refresh token to user
    user.refreshToken = tokens.refreshToken;
    await user.save();
    
    // Set cookies
    await setAuthCookies(tokens.accessToken, tokens.refreshToken);
    
    // Create audit log
    await AuditLog.create({
      user: user._id,
      action: 'LOGIN',
      entity: 'User',
      entityId: user._id,
      ipAddress: getClientIP(request),
      userAgent: getUserAgent(request),
    });
    
    return NextResponse.json({
      success: true,
      data: {
        user: {
          id: user._id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          avatar: user.avatar,
        },
      },
      message: 'Login successful',
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
