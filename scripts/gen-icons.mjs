import { PNG } from 'pngjs';
import fs from 'fs';
import path from 'path';

const sizes = [16,32,48,128];
const outDir = path.resolve('public','icons');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

for (const size of sizes) {
  const png = new PNG({ width: size, height: size });
  // simple gradient placeholder
  for (let y=0; y<size; y++) {
    for (let x=0; x<size; x++) {
      const idx = (size * y + x) << 2;
      const t = x/size;
      png.data[idx] = 220;          // R
      png.data[idx+1] = 20 + 200*t; // G
      png.data[idx+2] = 40;         // B
      png.data[idx+3] = 255;        // A
    }
  }
  const file = path.join(outDir, `${size}.png`);
  png.pack().pipe(fs.createWriteStream(file));
  console.log('Generated icon', file);
}
