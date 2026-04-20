import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f4f7ff',
          500: '#365CF5',
          700: '#1f3ccc'
        }
      }
    }
  },
  plugins: []
};

export default config;
