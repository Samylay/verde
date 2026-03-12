import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const JWT_EXPIRY = process.env.JWT_EXPIRY || '7d';

export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRY });
}

export function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

/**
 * Extract and verify the user from an incoming request.
 * Returns the decoded JWT payload or null.
 */
export function getUser(request) {
  const header = request.headers.get('authorization');
  if (!header || !header.startsWith('Bearer ')) return null;
  try {
    return verifyToken(header.split(' ')[1]);
  } catch {
    return null;
  }
}

/**
 * Middleware-like helper: returns a 401 response if no valid token.
 * Use at the top of protected route handlers:
 *
 *   const user = requireAuth(request);
 *   if (user instanceof NextResponse) return user;
 */
export function requireAuth(request) {
  const user = getUser(request);
  if (!user) {
    return NextResponse.json(
      { error: { message: 'Authentication required', code: 'AUTH_REQUIRED' } },
      { status: 401 }
    );
  }
  return user;
}

/**
 * Same as requireAuth but also checks organizationId exists.
 */
export function requireAuthWithOrg(request) {
  const result = requireAuth(request);
  if (result instanceof NextResponse) return result;
  if (!result.organizationId) {
    return NextResponse.json(
      { error: { message: 'Organization context required', code: 'ORG_REQUIRED' } },
      { status: 400 }
    );
  }
  return result;
}
