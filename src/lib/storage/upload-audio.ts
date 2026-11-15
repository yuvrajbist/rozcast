import { adminClient } from '@/lib/supabase/admin';

export async function uploadAudio(
  audio: Blob,
  fileName: string
) {
  const { error } =
    await adminClient.storage
      .from('briefings')
      .upload(
        fileName,
        audio,
        {
          contentType:
            'audio/mpeg',
          upsert: true,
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
