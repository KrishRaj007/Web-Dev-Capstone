/** @type {import('tailwindcss').Config} */
export default {
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'sans-serif'] },
      borderRadius: { sm: '2px', DEFAULT: '3px', md: '3px', lg: '4px' },
      colors: {
        canvas: '#ffffff', surface: '#f5f7fa', border: '#cbd5e1',
        ink: '#111827', muted: '#475569', primary: '#1d4ed8',
        danger: '#b91c1c', success: '#15803d',
      },
    },
  },
};
