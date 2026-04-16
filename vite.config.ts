import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // 청크 크기 경고 제한 증가
    chunkSizeWarningLimit: 1000,
    // 빌드 최적화
    rollupOptions: {
      output: {
        // 수동 청크 분할로 번들 크기 최적화
        manualChunks: {
          // React 관련 라이브러리를 별도 청크로
          'react-vendor': ['react', 'react-dom'],
          // Firebase 관련 라이브러리를 별도 청크로
          'firebase-vendor': ['firebase/app', 'firebase/firestore'],
          // Framer Motion을 별도 청크로
          'animation-vendor': ['framer-motion'],
        },
      },
    },
    // 소스맵 생성 (프로덕션에서는 false로 설정 가능)
    sourcemap: false,
    // 압축 최적화
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // 프로덕션에서 console.log 제거
        drop_debugger: true,
      },
    },
  },
  // 개발 서버 최적화
  server: {
    hmr: {
      overlay: true,
    },
  },
})
