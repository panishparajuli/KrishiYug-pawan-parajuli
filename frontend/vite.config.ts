import path from "path"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    // Performance optimizations
    target: 'esnext',
    minify: 'terser',
    // TSC types for terserOptions/manualChunks can be strict; cast to `any` to avoid type mismatch
    terserOptions: ( {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    } as any ),
    // Let Rollup/Vite handle chunking automatically (manualChunks removed to avoid rolldown type/function mismatch)
    rollupOptions: {},
    // Enable gzip compression
    reportCompressedSize: true,
    chunkSizeWarningLimit: 1000,
  },
  server: {
    // Development server optimizations
    open: true,
    hmr: {
      overlay: false,
    },
  },
  optimizeDeps: {
    // Pre-bundle dependencies for faster dev server startup
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      'framer-motion',
      'lucide-react',
      'axios',
      'zod',
    ],
  },
})