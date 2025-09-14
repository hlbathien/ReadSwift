import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig(() => ({
  plugins: [react()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        reader: resolve(__dirname, 'src/reader/reader.html'),
        popup: resolve(__dirname, 'src/popup/popup.html'),
        options: resolve(__dirname, 'src/options/options.html'),
        'service-worker': resolve(__dirname, 'src/background/service-worker.ts'),
        'selection': resolve(__dirname, 'src/content/selection.ts'),
  'extractor': resolve(__dirname, 'src/content/extractor.ts'),
  'pdf-worker': resolve(__dirname, 'src/pdf/pdf-worker.ts')
      },
      output: {
        entryFileNames: (chunk) => {
          if (chunk.name === 'service-worker') return 'background/service-worker.js';
          if (['selection','extractor'].includes(chunk.name)) return `content/${chunk.name}.js`;
          if (chunk.name === 'pdf-worker') return 'pdf/pdf-worker.js';
            return 'assets/[name].js';
        }
      }
    }
  }
}));
