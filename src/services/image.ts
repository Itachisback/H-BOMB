import sharp from 'sharp';
import axios from 'axios';

export async function fetchImageBuffer(url: string): Promise<Buffer> {
  const res = await axios.get(url, { responseType: 'arraybuffer' });
  return Buffer.from(res.data);
}

export async function generateBlurLevels(input: Buffer, levels = [20, 12, 8, 5, 3, 1]) {
  const outputs: Buffer[] = [];
  for (const sigma of levels) {
    const buf = await sharp(input).blur(sigma).toFormat('png').toBuffer();
    outputs.push(buf);
  }
  return outputs;
}
