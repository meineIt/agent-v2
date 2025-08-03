import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        primary: "var(--primary)",
        "primary-hover": "var(--primary-hover)",
        dark: "var(--dark)",
        "dark-hover": "var(--dark-hover)",
        border: "var(--border)",
        "border-light": "var(--border-light)",
        "text-light": "var(--text-light)",
        "user-bubble": "var(--user-bubble)",
        "bot-bubble": "var(--bot-bubble)",
      },
      fontFamily: {
        'montserrat': ['Montserrat', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;
