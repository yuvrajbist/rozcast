'use server';

import { headers } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { describeAuthError } from '@/features/auth/auth-error';
import { forgotPasswordSchema, resetPasswordSchema, type SignupState } from '@/features/auth/signup-schema';

export async function requestPasswordReset(_previous: SignupState, formData: FormData): Promise<SignupState> {
  const result = forgotPasswordSchema.safeParse({ email: formData.get('email') });
  if (!result.success) return { errors: result.error.flatten().fieldErrors };

  try {
    // Server Actions validate the request origin against the host before executing.
    const origin = (await headers()).get('origin');
    if (!origin) return { message: 'Unable to create a reset link. Refresh the page and try again.' };
    const supabase = await createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(result.data.email, {
      redirectTo: new URL('/auth/recovery', origin).toString(),
    });
    if (error) return { message: describeAuthError(error) };
    return { success: true, message: 'If an account exists for this email, you’ll receive a password reset link. Check your inbox and spam folder. Open the link in this browser.' };
  } catch (error) {
    return { message: describeAuthError(error) };
  }
}

export async function resetPassword(_previous: SignupState, formData: FormData): Promise<SignupState> {
  const result = resetPasswordSchema.safeParse({
    password: formData.get('password'), confirmPassword: formData.get('confirmPassword'),
  });
  if (!result.success) return { errors: result.error.flatten().fieldErrors };

  try {
    const supabase = await createClient();
    const { data, error: sessionError } = await supabase.auth.getUser();
    if (sessionError || !data.user) return { message: 'Your reset session has expired. Request a new password reset link.' };
    const { error } = await supabase.auth.updateUser({ password: result.data.password });
    if (error) return { message: describeAuthError(error) };
    return { success: true, message: 'Your password has been updated. You can now continue to your briefings.' };
  } catch (error) {
    return { message: describeAuthError(error) };
  }
}
