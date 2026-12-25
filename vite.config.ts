import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({plugins:[react()],server:{proxy:{'/api':{target:'https://the-ukaegbu-s-club-house.princendukaihe799.workers.dev',changeOrigin:true,secure:true,configure(proxy){proxy.on('proxyReq',proxyReq=>proxyReq.setHeader('Origin','https://the-ukaegbu-s-club-house.princendukaihe799.workers.dev'))}}}},build:{rollupOptions:{output:{manualChunks(id){if(id.includes('node_modules/react/'))return 'react-vendor';if(id.includes('node_modules/motion/'))return 'motion-vendor';}}}}});
