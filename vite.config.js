import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import basicSsl from '@vitejs/plugin-basic-ssl';
import { pwaUpdateBuild } from 'pwa-update-kit/vite';

// vite-plugin-pwa 0.20 reads its own package metadata via __dirname. Some
// Windows Node launchers expose the eval directory as a global __dirname,
// which makes that lookup escape the project. Remove that fallback so the
// plugin can resolve its package-relative path normally.
if (globalThis.__dirname === '.') delete globalThis.__dirname;
const { VitePWA } = await import('vite-plugin-pwa');

const projectDirectory = path.dirname(fileURLToPath(import.meta.url));
const certificateDirectory = path.join(projectDirectory, 'certs');
const certificatePath = path.join(certificateDirectory, 'khord-cert.pem');
const keyPath = path.join(certificateDirectory, 'khord-key.pem');
const packageJson = JSON.parse(fs.readFileSync(path.join(projectDirectory, 'package.json'), 'utf8'));
const hasCertificate = fs.existsSync(certificatePath) && fs.existsSync(keyPath);
const https = hasCertificate
  ? { cert: fs.readFileSync(certificatePath), key: fs.readFileSync(keyPath) }
  : true;
const { plugin: updateBuild, diagnosticHeaders } = pwaUpdateBuild({ appName: 'Khord', version: packageJson.version });

export default defineConfig({
  root: projectDirectory,
  base: '/',
  plugins: [
    ...(hasCertificate ? [] : [basicSsl()]),
    svelte(),
    updateBuild,
    VitePWA({
      registerType: 'prompt',
      scope: '/',
      devOptions: { enabled: true, type: 'module' },
      includeAssets: ['favicon.svg'],
      manifest: {
        id: '/',
        name: 'Khord',
        short_name: 'Khord',
        version: packageJson.version,
        description: 'ChordPro song viewer with visual metronome',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        theme_color: '#1a1a2e',
        background_color: '#1a1a2e',
        icons: [
          { src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: 'index.html'
      }
    })
  ],
  server: {
    host: true,
    https,
    port: 5203,
    headers: diagnosticHeaders
  },
  preview: {
    host: true,
    https,
    port: 5204,
    headers: diagnosticHeaders
  }
});
