import { mkdir, writeFile } from 'fs/promises';

import path from 'path';

import { randomUUID } from 'crypto';

import { elevenlabs } from '@/lib/elevenlabs/client';

import { parseDialogue } from '@/lib/audio/parse-dialogue';

async function streamToBuffer(
  stream: ReadableStream<Uint8Array>
) {
  const reader = stream.getReader();

  const chunks: Uint8Array[] = [];

  while (true) {
    const { done, value } =
      await reader.read();

    if (done) break;

    if (value) {
      chunks.push(value);
    }
  }

  return Buffer.concat(chunks);
}

export async function generateAudio(
  script: string
) {
  const inputs =
    parseDialogue(script);

  const audioStream =
    await elevenlabs.textToDialogue.convert(
      {
        inputs,
      }
    );

  const buffer =
    await streamToBuffer(
      audioStream
    );

  const tempDir =
    path.join(
      process.cwd(),
      '.tmp'
    );

  await mkdir(tempDir, {
    recursive: true,
  });

  const filePath =
    path.join(
      tempDir,
      `${randomUUID()}.mp3`
    );

  await writeFile(
    filePath,
    buffer
  );

  return filePath;
}