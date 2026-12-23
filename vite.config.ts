import react from '@vitejs/plugin-react'; // giữ nguyên dòng plugin đang có
import { defineConfig } from 'vitest/config'; // ĐỔI từ 'vite' sang 'vitest/config'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    restoreMocks: true,
  },
});
