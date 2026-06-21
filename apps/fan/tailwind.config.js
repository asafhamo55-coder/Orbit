/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      // Map utilities to the live ORBIT tokens injected via NativeWind `vars()`,
      // mirroring the web app so brand/theme stays pixel-aligned (§12).
      colors: {
        void: 'var(--orbit-color-void)',
        panel: 'var(--orbit-color-panel)',
        magenta: 'var(--orbit-color-magenta)',
        cyan: 'var(--orbit-color-cyan)',
        violet: 'var(--orbit-color-violet)',
        gold: 'var(--orbit-color-gold)',
        ivory: 'var(--orbit-color-ivory)',
        muted: 'var(--orbit-color-muted)',
      },
      borderRadius: {
        sm: 'var(--orbit-radius-sm)',
        md: 'var(--orbit-radius-md)',
        lg: 'var(--orbit-radius-lg)',
        xl: 'var(--orbit-radius-xl)',
      },
    },
  },
  plugins: [],
};
