import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';

const JWT_SECRET = process.env.JWT_SECRET || 'cms-jwt-secret-key-2026-secure';

export interface UserSession {
  id: string;
  email: string;
  name: string;
  role: 'SUPER_ADMIN' | 'ADMIN_CONTENT' | 'HR' | 'SALES';
}

/**
 * Generate a JWT token for user session
 */
export function generateToken(user: UserSession): string {
  return jwt.sign(user, JWT_SECRET, { expiresIn: '7d' });
}

/**
 * Verify a JWT token
 */
export function verifyToken(token: string): UserSession | null {
  try {
    return jwt.verify(token, JWT_SECRET) as UserSession;
  } catch (error) {
    return null;
  }
}

/**
 * Check if the user role satisfies permissions for a resource
 */
export function hasAccess(userRole: UserSession['role'], allowedRoles: UserSession['role'][]): boolean {
  if (userRole === 'SUPER_ADMIN') {
    return true; // Super admin can access everything
  }
  return allowedRoles.includes(userRole);
}

/**
 * Helper to get the authenticated user session from a request or cookies
 */
export async function getSession(req?: NextRequest): Promise<UserSession | null> {
  let token: string | undefined;

  if (req) {
    // Check authorization header
    const authHeader = req.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    }
  }

  // Fallback to cookies
  if (!token) {
    const cookieStore = await cookies();
    token = cookieStore.get('token')?.value;
  }

  if (!token) {
    return null;
  }

  return verifyToken(token);
}

/**
 * Role boundaries config
 */
export const ROLE_PERMISSIONS = {
  PAGES: ['ADMIN_CONTENT'] as UserSession['role'][],
  MENUS: ['ADMIN_CONTENT'] as UserSession['role'][],
  HOMEPAGE: ['ADMIN_CONTENT'] as UserSession['role'][],
  SERVICES: ['ADMIN_CONTENT'] as UserSession['role'][],
  INDUSTRIES: ['ADMIN_CONTENT'] as UserSession['role'][],
  PRODUCTS: ['ADMIN_CONTENT'] as UserSession['role'][],
  BLOGS: ['ADMIN_CONTENT'] as UserSession['role'][],
  MEDIA: ['ADMIN_CONTENT'] as UserSession['role'][],
  SETTINGS: ['ADMIN_CONTENT'] as UserSession['role'][],
  CAREERS: ['HR'] as UserSession['role'][],
  INQUIRIES: ['SALES'] as UserSession['role'][],
};
