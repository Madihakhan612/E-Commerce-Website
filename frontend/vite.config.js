import {defineConfig} from 'vite';import react from '@vitejs/plugin-react';
const proxy=Object.fromEntries(['/api','/uploads'].map(path=>[path,'http://localhost:4000']));export default defineConfig({plugins:[react()],server:{port:5173,strictPort:true,proxy},preview:{port:5173,strictPort:true,proxy}});
