import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/utils/**/*.{js,ts,jsx,tsx}",
    "./src/constants/**/*.{js,ts,jsx,tsx}",
  ],
  // Hover styles only on devices that can hover (no sticky hover on phones)
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      colors: {
        lightGray: 'rgb(var(--color-light-gray) / <alpha-value>)',
        primary: 'rgb(var(--color-primary) / <alpha-value>)',
        secondary: 'rgb(var(--color-secondary) / <alpha-value>)',
        offWhite: 'rgb(var(--color-off-white) / <alpha-value>)',
        purpleAccent: 'rgb(var(--color-purple-accent) / <alpha-value>)',
        link: 'rgb(var(--color-link) / <alpha-value>)',
        budget: 'rgb(var(--color-budget) / <alpha-value>)',
        danger: 'rgb(var(--color-danger) / <alpha-value>)',
        fieldBorder: 'rgb(var(--color-field-border) / <alpha-value>)',
        funded: 'rgb(var(--color-funded) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['var(--font-geist-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
} satisfies Config;
