export default {
      content: ['./index.html', './src/**/*.js'],
      theme: {
        extend: {
          colors: {
            choco: {
              950: '#241108',
              900: '#3B1E10',
              800: '#4F2916',
              700: '#6B3A20',
              600: '#8C4E2B',
            },
            cream: {
              50: '#FFFDF9',
              100: '#FDF8F2',
              200: '#F8EFE2',
            },
            beige: {
              100: '#F3E8D8',
              200: '#E7D5BC',
              300: '#D6BC99',
            },
            gold: {
              400: '#F0BC52',
              500: '#E5A93C',
              600: '#C88D24',
            },
            leaf: {
              600: '#4A6B3E',
              700: '#38542E',
            }
          },
          fontFamily: {
            display: ['Fredoka', 'cursive', 'sans-serif'],
            sans: ['Plus Jakarta Sans', 'sans-serif'],
          },
          boxShadow: {
            'soft': '0 10px 30px -5px rgba(59, 30, 16, 0.08)',
            'card': '0 12px 28px -6px rgba(59, 30, 16, 0.12)',
            'float': '0 20px 40px -10px rgba(59, 30, 16, 0.22)',
          }
        }
      }
    };
