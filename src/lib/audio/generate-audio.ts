import { elevenlabs } from '@/lib/elevenlabs/client';
import { parseDialogue } from '@/lib/audio/parse-dialogue';

const MAX_DIALOGUE_CHARACTERS = 1900;
type Dialogue = ReturnType<typeof parseDialogue>;

export function splitDialogue(script: string) {
  const chunks: Dialogue[] = [];
  let current: Dialogue = [];
  let length = 0;

  for (const { text, voiceId } of parseDialogue(script)) {
    let remaining = text;
    while (remaining) {
      const capacity = MAX_DIALOGUE_CHARACTERS - length;
      if (remaining.length > capacity && current.length) {
        chunks.push(current);
        current = [];
        length = 0;
        continue;
      }

      const boundary = remaining.lastIndexOf(' ', capacity);
      const end = remaining.length <= capacity ? remaining.length : boundary > 0 ? boundary : capacity;
      const part = remaining.slice(0, end);
      current.push({ text: part, voiceId });
      length += part.length;
      remaining = remaining.slice(end).trimStart();
    }
  }

  if (current.length) chunks.push(current);
  return chunks;
}

export async function generateAudio(inputs: Dialogue) {
  const audio = await elevenlabs.textToDialogue.convert({
    inputs,
    modelId: 'eleven_v3',
    outputFormat: 'mp3_44100_64',
  });

  const bytes = Buffer.from(await new Response(audio).arrayBuffer());
  let start = 0;
  let end = bytes.length;
  // Remove per-request metadata so concatenated parts form a single MP3 stream.
  if (end >= 10 && bytes.toString('ascii', 0, 3) === 'ID3') {
    start = 10 + bytes.subarray(6, 10).reduce((size, byte) => (size << 7) | byte, 0);
    if (bytes[3] === 4 && (bytes[5] & 0x10)) start += 10;
  }
  if (end >= 128 && bytes.toString('ascii', end - 128, end - 125) === 'TAG') end -= 128;

  if (start + 208 <= end && bytes[start] === 0xff && (bytes[start + 1] & 0xfe) === 0xfa) {
    const mono = (bytes[start + 3] & 0xc0) === 0xc0;
    const markerOffset = start + (mono ? 21 : 36) + ((bytes[start + 1] & 1) ? 0 : 2);
    const marker = bytes.toString('ascii', markerOffset, markerOffset + 4);
    if (marker === 'Info' || marker === 'Xing') {
      const bitrate = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320][bytes[start + 2] >> 4];
      if (bitrate) start += Math.floor(144000 * bitrate / 44100) + ((bytes[start + 2] >> 1) & 1);
    }
  }

  if (start >= end || bytes[start] !== 0xff || (bytes[start + 1] & 0xe0) !== 0xe0) {
    throw new Error('Audio provider returned invalid MP3 data.');
  }
  return new Blob([new Uint8Array(bytes.subarray(start, end))], { type: 'audio/mpeg' });
}
