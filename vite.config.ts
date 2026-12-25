import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Only `src/` (via index.html) and `public/` are bundled.
// The `design/` folder (Stitch reference exports) is never imported and never copied to dist.
export default defineConfig({
  plugins: [react()],
  server: { host: true },
  build: {
    target: 'es2020',
    sourcemap: false,
  },
});
