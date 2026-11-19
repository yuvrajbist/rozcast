import { NextResponse, type NextRequest } from 'next/server';

import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get('token_hash');

  if (tokenHash) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: 'email',
      });

      if (!error && data.session) {
        return NextResponse.redirect(new URL('/onboarding', request.url));
      }
    } catch {
      // Offer the same retry path when the verification service is unavailable.
    }
  }

  return NextResponse.redirect(new URL('/signup?error=confirmation_failed', request.url));
}
