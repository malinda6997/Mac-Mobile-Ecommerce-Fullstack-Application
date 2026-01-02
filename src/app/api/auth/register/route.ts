// ===========================================
// AUTH REGISTER API ROUTE
// ===========================================

import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { User, AuditLog } from '@/models';
import { generateTokens, setAuthCookies } from '@/lib';
import { registerSchema } from '@/lib/validations';
import { getClientIP, getUserAgent } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const validationResult = registerSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { success: false, errors: validationResult.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    
    const { email, password, firstName, lastName } = validationResult.data;
    
    await connectDB();
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { success: false, error: 'Email already registered' },
        { status: 409 }
      );
    }
    
    // Create new user
    const user = await User.create({
      email,
      password,
      firstName,
      lastName,
      role: 'USER',
    });
    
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
      action: 'CREATE',
      entity: 'User',
      entityId: user._id,
      newData: { email, firstName, lastName },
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
        },
      },
      message: 'Registration successful',
    }, { status: 201 });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
