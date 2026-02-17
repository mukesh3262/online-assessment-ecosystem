import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './resources/**/*.blade.php',
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
        './resources/**/*.{js,ts,jsx,tsx}',
    ],

    darkMode: 'class',

    theme: {
        container: {
            center: true,
        },
        extend: {
            colors: {
                primary: {
                    DEFAULT: '#4361ee',
                    light: '#eaf1ff',
                    'extra-light': '#F6F4FF',
                    'dark-light': 'rgba(67,97,238,.15)',
                },
                secondary: {
                    DEFAULT: '#805dca',
                    light: '#ebe4f7',
                    'dark-light': 'rgb(128 93 202 / 15%)',
                },
                success: {
                    DEFAULT: '#00ab55',
                    light: '#ddf5f0',
                    'dark-light': 'rgba(0,171,85,.15)',
                },
                danger: {
                    DEFAULT: '#e7515a',
                    light: '#fff5f5',
                    'dark-light': 'rgba(231,81,90,.15)',
                },
                warning: {
                    DEFAULT: '#e2a03f',
                    light: '#fff9ed',
                    'dark-light': 'rgba(226,160,63,.15)',
                },
                info: {
                    DEFAULT: '#2196f3',
                    light: '#e7f7ff',
                    'dark-light': 'rgba(33,150,243,.15)',
                },
                dark: {
                    DEFAULT: '#3b3f5c',
                    light: '#eaeaec',
                    'dark-light': 'rgba(59,63,92,.15)',
                },
                black: {
                    DEFAULT: '#0e1726',
                    light: '#e3e4eb',
                    'dark-light': 'rgba(14,23,38,.15)',
                },
                white: {
                    DEFAULT: '#ffffff',
                    light: '#e0e6ed',
                    dark: '#888ea8',
                },
                green: {
                    500: '#67D777',
                },
                FBFAFF: '#FBFAFF',
                gray: {
                    25: '#f9f9f9',
                    50: '#ECECEC',
                    100: '#D6D6D6',
                    300: '#828282',
                    400: '#54545E',
                    500: '#0A0717',
                },
                blue: {
                    100: '#F6F4FF',
                    300: '#46368B',
                    400: '#372973',
                },
                green: {
                    100: "#DDFFE4",
                    300: '#65CB7B',
                    800: "#008000",
                    900: '#33A844',
                },
                purple: {
                    25: "#EDECFF",
                    50: "#F1EEFF",
                    100: '#F6F4FF',
                    200: '#AEA9FF',
                    300: '#EDEAFF',
                    600: '#907BEA',
                    700: '#7456F1',
                    // 900: '#008000',
                },
                orange: {
                    50: "#FFF0E9",
                    100: "#F8796F",
                    200: '#FFF7E3',
                    400: '#EA5455',
                    500:"#F27430",
                },
                yellow: {
                    500: '#FCA61F',
                },
            },
            fontFamily: {
                // publicsans: ['publicsans', 'sans-serif'],
                publicsans: ['Public Sans', 'serif'],
                iconmoon: 'icomoon',
            },
            spacing: {
                4.5: '18px',
            },
            boxShadow: {
                custom1: '0px 3px 12px 0px rgba(0, 0, 0, 0.08)',
                custom2: '0px 4px 12px 0px rgba(0, 0, 0, 0.08)',
                custom3: '0px 4px 24px 0px rgba(0, 0, 0, 0.08)',
                custom4: '0px -4px 24px 0px rgba(0, 0, 0, 0.08)',
                custom5: '0px 4px 24px 0px rgba(0, 0, 0, 0.12)',
                custom6: '0px 4px 20px 0px rgba(0, 0, 0, 0.08)',
                custom7: '0px -4px 24px 0px rgba(0, 0, 0, 0.08)',
                '3xl': '0 2px 2px rgb(224 230 237 / 46%), 1px 6px 7px rgb(224 230 237 / 46%)',
            },
            screens: {
                mobile: { max: '576px' }, // Custom mobile breakpoint
                // smallmobile: { max: '576px' }, // Custom mobile breakpoint
                smallmobile: { max: '441px' }, // Custom mobile breakpoint
            },
            typography: ({ theme }) => ({
                DEFAULT: {
                    css: {
                        '--tw-prose-invert-headings':
                            theme('colors.white.dark'),
                        '--tw-prose-invert-links': theme('colors.white.dark'),
                        h1: {
                            fontSize: '40px',
                            marginBottom: '0.5rem',
                            marginTop: 0,
                        },
                        h2: {
                            fontSize: '32px',
                            marginBottom: '0.5rem',
                            marginTop: 0,
                        },
                        h3: {
                            fontSize: '28px',
                            marginBottom: '0.5rem',
                            marginTop: 0,
                        },
                        h4: {
                            fontSize: '24px',
                            marginBottom: '0.5rem',
                            marginTop: 0,
                        },
                        h5: {
                            fontSize: '20px',
                            marginBottom: '0.5rem',
                            marginTop: 0,
                        },
                        h6: {
                            fontSize: '16px',
                            marginBottom: '0.5rem',
                            marginTop: 0,
                        },
                        p: { marginBottom: '0.5rem' },
                        li: { margin: 0 },
                        img: { margin: 0 },
                    },
                },
            }),
        },
    },

    // plugins: [forms],

    plugins: [
        forms,
        // require("@tailwindcss/forms")({
        //     strategy: "class",
        // }),
        require('@tailwindcss/typography'),
        require('@tailwindcss/line-clamp'),
    ],
};
