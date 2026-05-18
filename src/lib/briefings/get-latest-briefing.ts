import { createClient } from '@/lib/supabase/server';

export async function getLatestBriefing(
  userId: string
) {
  const supabase =
    await createClient();

  const { data } =
    await supabase
      .from('briefings')
      .select('*')
      .eq('user_id', userId)
      .order(
        'generated_at',
        {
          ascending: false,
        }
      )
      .limit(1)
      .single();

  return data;
}