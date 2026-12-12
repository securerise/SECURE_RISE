import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Check if the path is user-dashboard or admin-dashboard
  const isProtectedRoute = pathname.startsWith('/user-dashboard') || pathname.startsWith('/admin-dashboard');
  
  // Check if the path is the login page (to avoid redirect loop)
  const isAuthPage = pathname.startsWith('/auth-page/login');
  
  if (isProtectedRoute && !isAuthPage) {
    // Custom JWT cookie (credentials / one-tap login)
    const authToken = request.cookies.get('auth-token');

    // NextAuth session cookie (Google OAuth) — v4 names differ on http vs https
    const nextAuthToken =
      request.cookies.get('next-auth.session-token') ||
      request.cookies.get('__Secure-next-auth.session-token');

    // If neither session cookie exists, redirect to login.
    // Actual token verification happens server-side in getAuthUser.
    if (!authToken && !nextAuthToken) {
      const loginUrl = new URL('/auth-page/login', request.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/user-dashboard/:path*',
    '/admin-dashboard/:path*',
  ],
};
