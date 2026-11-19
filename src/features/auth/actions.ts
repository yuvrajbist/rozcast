'use server';

import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { signupSchema, loginSchema, type SignupState } from '@/features/auth/signup-schema';
import { describeAuthError } from '@/features/auth/auth-error';

export async function signIn(_previous: SignupState, formData: FormData): Promise<SignupState> {
  const result = loginSchema.safeParse({ email: formData.get('email'), password: formData.get('password') });
  if (!result.success) return { errors: result.error.flatten().fieldErrors };
  const { email, password } = result.data;

  const supabase = await createClient();

  try {
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { message: describeAuthError(error) };
  }
  } catch (error) {
    return { message: describeAuthError(error) };
  }

  redirect('/dashboard');
}

export async function signUp(_previous: SignupState, formData: FormData): Promise<SignupState> {
  const result = signupSchema.safeParse({
    fullName: formData.get('fullName') ?? '',
    email: formData.get('email'),
    gender: formData.get('gender') ?? '',
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  });
  if (!result.success) return { errors: result.error.flatten().fieldErrors };
  const { email, password, fullName, gender } = result.data;

  const supabase = await createClient();

  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName || null, gender: gender || null } },
    });

    if (error) return { message: describeAuthError(error) };

    if (data.session) {
      await supabase.auth.signOut({ scope: 'local' });
      return { message: 'Email verification is unavailable. Please contact support.' };
    }

    return {
      success: true,
      message: 'Check your inbox and spam folder. Open the confirmation link to verify your email and continue.',
    };
  } catch (error) {
    return { message: describeAuthError(error) };
  }
}

export async function signOut() {
  const supabase = await createClient();

  const { error } = await supabase.auth.signOut();
  if (error) return { error: 'Unable to log out. Please try again.' };

  redirect('/login');
}
