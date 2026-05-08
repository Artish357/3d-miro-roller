import path from 'path';
import fs from 'fs';
import dns from 'dns';
import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import { env } from 'process';

// https://vitejs.dev/config/server-options.html#server-host
dns.setDefaultResultOrder('verbatim');

// make sure vite picks up all html files in root, needed for vite build
const allHtmlEntries: { [key: string]: string } = fs
  .readdirSync('src')
  .filter((file) => path.extname(file) === '.html')
  .reduce((acc, file) => {
    acc[path.basename(file, '.html')] = path.resolve(__dirname, 'src', file);

    return acc;
  }, {} as  { [key: string]: string });

// https://vitejs.dev/config/
export default defineConfig({
  root: 'src',
  publicDir: '../public',
  base: env.BASE_URL || '/',
  resolve: {
    alias: [
      // Halves the rpg-dice-roller chunk (~280KB decoded, ~70KB gzip) by
      // pointing mathjs at its number-only entry, which exposes the same
      // evaluate() API rpg-dice-roller relies on. Done at the build layer
      // so we don't have to fork the upstream package.
      { find: /^mathjs$/, replacement: 'mathjs/number' },
    ],
  },
  build: {
    rollupOptions: {
      input: allHtmlEntries,
    },
    outDir: '../dist',
  },
  plugins: [react()],
  server: {
    port: 3000,
  },
});
