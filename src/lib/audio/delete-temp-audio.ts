import { unlink } from 'fs/promises';

export async function deleteTempAudio(
  filePath: string
) {
  try {
    await unlink(filePath);
  } catch {
    // ignore cleanup errors
  }
}