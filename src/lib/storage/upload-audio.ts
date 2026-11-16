import { adminClient } from '@/lib/supabase/admin';

export async function uploadAudio(
  audio: Blob,
  fileName: string
) {
  // Retry transient uploads with the same bytes, without another TTS request.
  for (let attempt = 0; attempt < 3; attempt++) {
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

    if (!error) break;
    if (attempt === 2 || ![408, 429, 500, 502, 503, 504].includes(Number(error.statusCode))) {
      throw error;
    }
    await new Promise((resolve) => setTimeout(resolve, 500 * 2 ** attempt));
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
