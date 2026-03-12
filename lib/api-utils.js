import { NextResponse } from 'next/server';

/**
 * Wrap an async route handler with error handling.
 */
export function handler(fn) {
  return async (request, context) => {
    try {
      return await fn(request, context);
    } catch (err) {
      console.error(`[API Error] ${request.method} ${request.url}:`, err.message);
      const status = err.statusCode || 500;
      const message = err.statusCode ? err.message : 'An unexpected error occurred';
      return NextResponse.json(
        {
          error: {
            message,
            code: err.code || 'INTERNAL_ERROR',
          },
        },
        { status }
      );
    }
  };
}

export class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

/**
 * Parse JSON body from request, return parsed object.
 */
export async function parseBody(request) {
  try {
    return await request.json();
  } catch {
    throw new AppError('Invalid JSON body', 400, 'INVALID_JSON');
  }
}

/**
 * Parse search params to plain object.
 */
export function getParams(request) {
  const url = new URL(request.url);
  const params = {};
  url.searchParams.forEach((v, k) => { params[k] = v; });
  return params;
}
