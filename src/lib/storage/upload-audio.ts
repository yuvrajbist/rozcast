import { randomUUID } from 'crypto';

import { adminClient } from '@/lib/supabase/admin';

export async function uploadAudio(
  audio: Blob
) {
  const fileName =
    `briefings/${randomUUID()}.mp3`;

  const { error } =
    await adminClient.storage
      .from('briefings')
      .upload(
        fileName,
        audio,
        {
          contentType:
            'audio/mpeg',
        }
      );

  if (error) {
    throw error;
  }

  const {
    data: publicUrlData,
  } =
    adminClient.storage
      .from('briefings')
      .getPublicUrl(
        fileName
      );

  return publicUrlData.publicUrl;
}