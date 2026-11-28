'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { parseRegionSelection } from '@/lib/region/region-preference';

export async function saveRegion(formData: FormData) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect('/login');
  const region = parseRegionSelection(formData.get('region'));
  const { error } = await supabase.auth.updateUser({ data: { preferred_region: region, region_confirmed: true } });
  if (error) throw new Error('Unable to save your region. Please try again.');
  revalidatePath('/account');
  revalidatePath('/for-you');
  redirect('/account?saved=1');
}
