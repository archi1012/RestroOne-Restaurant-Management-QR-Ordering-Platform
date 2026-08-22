/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#6B4C57',
          hover:   '#4E3540',
          light:   '#C9BFC4',
          text:    '#FAF6F2',
        },
        sidebar: {
          bg:         '#4E3540',
          active:     '#6B4C57',
          activeText: '#FAF6F2',
          muted:      '#C9BFC4',
          border:     '#5C3F4A',
        },
        surface:  '#FAF6F2',
        card:     '#F1EAE3',
        border:   '#E4DAD0',
        heading:  '#2E2A27',
        muted:    '#7A7169',
        badge: {
          successBg:  '#E7EDE3',
          successText:'#7C9473',
          warningBg:  '#F5EAD3',
          warningText:'#C9A24B',
          errorBg:    '#F5E1DE',
          errorText:  '#B5564C',
          infoBg:     '#E8E3ED',
          infoText:   '#7A6B8A',
        },
      },
    },
  },
  plugins: [],
}
