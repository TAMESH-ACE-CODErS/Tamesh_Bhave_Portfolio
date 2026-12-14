module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Times New Roman'", 'Times', 'serif'],
        body: ['Calibri', 'system-ui', 'sans-serif'],
        script: ['"Great Vibes"', '"Dancing Script"', 'cursive'],
        editorial: ['Italiana', "'Times New Roman'", 'serif'],
        telemetry: ['"Space Grotesk"', 'Calibri', 'system-ui', 'sans-serif'],
        devanagari: ['"Noto Sans Devanagari"', 'Mangal', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
