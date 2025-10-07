import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import apiPlugin from './vite-plugin-api.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

export default defineConfig({
  plugins: [
    react(), 
    apiPlugin(),
    // Add reports API handler
    {
      name: 'reports-api',
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          if (req.url.startsWith('/api/reports')) {
            const { default: handler } = await import('./api/reports.js');
            handler(req, res);
          } else {
            next();
          }
        });
      }
    }
  ],
  root: './src',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
  },
  server: {
    open: true,
  },
  envPrefix: 'VITE_',
});
