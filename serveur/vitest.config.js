import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { environment: 'edge-runtime', include: ['essais/*.test.js'], testTimeout: 30000 } });
