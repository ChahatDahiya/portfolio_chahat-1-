/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          deep: '#050B18',
          midnight: '#08152B',
          secondary: '#102746',
          obsidian: '#02040A',
        },
        electric: {
          DEFAULT: '#2979FF',
          light: '#76C7FF',
          soft: 'rgba(41, 121, 255, 0.25)',
        },
        ink: {
          DEFAULT: '#F5F8FF',
          muted: 'rgba(245, 248, 255, 0.68)',
          subtle: 'rgba(245, 248, 255, 0.45)',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glass: '0 24px 64px -20px rgba(2, 4, 10, 0.8), inset 0 1px 0 rgba(118, 199, 255, 0.16)',
        glow: '0 0 40px rgba(41, 121, 255, 0.28)',
      },
    },
  },
  plugins: [],
};
