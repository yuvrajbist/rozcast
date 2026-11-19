type AuthFailure = { code?: string; status?: number; name?: string; message?: string };

const MESSAGES: Record<string, string> = {
  same_password: 'Choose a password different from your current password.',
  session_not_found: 'Your reset session has expired. Request a new password reset link.',
  otp_expired: 'This link is invalid or has expired. Request a new password reset link.',
  invalid_credentials: 'The email or password is incorrect. Check both and try again.',
  email_not_confirmed: 'Your email is not confirmed. Open the confirmation link in your inbox before signing in.',
  email_exists: 'An account with this email already exists. Sign in instead.',
  user_already_exists: 'An account with this email already exists. Sign in instead.',
  email_address_invalid: 'This email address is not accepted. Check for typos or use another address.',
  email_address_not_authorized: 'Email delivery to this address is restricted by the authentication service. Contact the app administrator.',
  over_email_send_rate_limit: 'The email sending limit has been reached. Wait before trying again, or contact the app administrator.',
  over_request_rate_limit: 'Too many authentication attempts. Wait a few minutes and try again.',
  signup_disabled: 'New account registration is currently disabled. Contact the app administrator.',
  email_provider_disabled: 'Email and password authentication is currently disabled. Contact the app administrator.',
  user_banned: 'This account is currently suspended. Contact the app administrator.',
  captcha_failed: 'The verification check failed. Refresh the page and try again.',
  request_timeout: 'The authentication request timed out. Please try again.',
  unexpected_failure: 'The authentication service could not complete the request. Please try again or contact the app administrator.',
};

export function describeAuthError(error: unknown) {
  const failure = error && typeof error === 'object' ? error as AuthFailure : {};
  const code = failure.code;
  if (code === 'weak_password') {
    return failure.message || 'This password does not meet the security requirements. Choose a longer, stronger password.';
  }
  if (code && MESSAGES[code]) return MESSAGES[code];
  if (failure.name === 'AuthRetryableFetchError' || failure.name === 'TypeError' || failure.status === 0) {
    return 'Could not connect to the authentication service. Check your connection and try again.';
  }
  if (failure.status === 429) return MESSAGES.over_request_rate_limit;
  if (failure.status && failure.status >= 500) return 'The authentication service is temporarily unavailable. Please try again later.';
  // Do not display raw database or infrastructure errors to users.
  return `Authentication failed${code && /^[a-z_]+$/.test(code) ? ` (${code})` : ''}. Please try again or contact the app administrator.`;
}
