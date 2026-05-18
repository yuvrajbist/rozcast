import { readFile } from 'fs/promises';

import path from 'path';

import { randomUUID } from 'crypto';

import { adminClient } from '@/lib/supabase/admin';

export async function uploadAudio(
  filePath: string
) {
  const supabase =
    adminClient;

  const fileBuffer =
    await readFile(
      path.resolve(filePath)
    );

  const fileName =
    `${randomUUID()}.mp3`;

  const { error } =
    await supabase.storage
      .from('briefings')
      .upload(
        fileName,
        fileBuffer,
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
  } = supabase.storage
    .from('briefings')
    .getPublicUrl(fileName);

  return publicUrlData.publicUrl;
}