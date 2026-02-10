/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Brand colors are defined in index.css @theme
        // These will be available as brand-50 through brand-900
      },
      spacing: {
        // Custom spacing for consistent layout
        '88': '352px', // Standard sidebar width (w-88)
      },
      width: {
        '88': '352px', // Standard sidebar width
      },
      maxWidth: {
        '88': '352px', // Standard sidebar max width
      },
      boxShadow: {
        'card-dark': '0 4px 6px -1px rgba(0, 0, 0, 0.2), 0 2px 4px -1px rgba(0, 0, 0, 0.16)',
        'card-light': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
      },
      borderRadius: {
        'card': '0.5rem', // 8px
      },
    },
  },
  plugins: [],
}
