import { AuthCard } from '@/components/auth/auth-card';
import { AuthHeader } from '@/components/auth/auth-header';
import { PasswordForm } from '@/components/auth/password-form';

export default function ForgotPasswordPage() {
  return <AuthCard><div className="space-y-8">
    <AuthHeader title="Forgot your password?" description="Enter your email and we’ll send you a link to reset your password." />
    <PasswordForm mode="request" />
  </div></AuthCard>;
}
