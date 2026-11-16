import 'server-only';
import { createClient } from '@/lib/supabase/server';

export async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  // app_metadata is managed by the backend; user_metadata is user-editable.
  if (error || !user || user.app_metadata?.role !== 'admin') {
    throw new Error('Administrator access required.');
  }
  return user;
}
