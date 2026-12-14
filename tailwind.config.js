export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { display: ['"Cormorant Garamond"', 'serif'], sans: ['Manrope', 'system-ui', 'sans-serif'] },
      colors: { ink: '#000000', bone: '#f5f5f3', ash: '#8a8a8a', line: '#262626', relic: '#c9c3b8' }
    }
  }
}
