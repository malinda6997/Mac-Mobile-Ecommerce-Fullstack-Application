// ===========================================
// AUTHENTICATION UTILITIES
// ===========================================

import { NextRequest } from 'next/server';
import { getAccessToken, getRefreshToken, updateAccessToken } from './cookies';
import { verifyAccessToken, verifyRefreshToken, generateAccessToken } from './jwt';
import { connectDB } from './db';
import { User } from '@/models';
import { TokenPayload, IUser } from '@/types';

export interface AuthResult {
  user: TokenPayload | null;
  error?: string;
}

export async function getAuthUser(request?: NextRequest): Promise<AuthResult> {
  try {
    // Get access token
    let accessToken: string | undefined;
    
    if (request) {
      accessToken = request.cookies.get('access_token')?.value;
    } else {
      accessToken = await getAccessToken();
    }

    // Try to verify access token
    if (accessToken) {
      const payload = verifyAccessToken(accessToken);
      if (payload) {
        return { user: payload };
      }
    }

    // Access token invalid or expired, try refresh token
    let refreshToken: string | undefined;
    
    if (request) {
      refreshToken = request.cookies.get('refresh_token')?.value;
    } else {
      refreshToken = await getRefreshToken();
    }

    if (!refreshToken) {
      return { user: null, error: 'No valid authentication token' };
    }

    // Verify refresh token
    const refreshPayload = verifyRefreshToken(refreshToken);
    if (!refreshPayload) {
      return { user: null, error: 'Invalid refresh token' };
    }

    // Verify user still exists and refresh token matches
    await connectDB();
    const user = await User.findById(refreshPayload.userId)
      .select('+refreshToken')
      .lean<IUser>();

    if (!user || !user.isActive || user.deletedAt) {
      return { user: null, error: 'User not found or inactive' };
    }

    if (user.refreshToken !== refreshToken) {
      return { user: null, error: 'Invalid refresh token' };
    }

    // Generate new access token
    const newAccessToken = generateAccessToken({
      userId: refreshPayload.userId,
      email: refreshPayload.email,
      role: refreshPayload.role,
    });

    // Update access token cookie (only if not in request context)
    if (!request) {
      await updateAccessToken(newAccessToken);
    }

    return {
      user: {
        userId: refreshPayload.userId,
        email: refreshPayload.email,
        role: refreshPayload.role,
        type: 'access',
      },
    };
  } catch (error) {
    console.error('Auth error:', error);
    return { user: null, error: 'Authentication failed' };
  }
}

export async function requireAuth(request?: NextRequest): Promise<TokenPayload> {
  const { user, error } = await getAuthUser(request);
  
  if (!user) {
    throw new Error(error || 'Unauthorized');
  }
  
  return user;
}

export async function requireAdmin(request?: NextRequest): Promise<TokenPayload> {
  const user = await requireAuth(request);
  
  if (user.role !== 'ADMIN') {
    throw new Error('Admin access required');
  }
  
  return user;
}

export function getClientIP(request: NextRequest): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'
  );
}

export function getUserAgent(request: NextRequest): string {
  return request.headers.get('user-agent') || 'unknown';
}
