import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-app-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-app-display)", "system-ui", "sans-serif"],
        mono: ["var(--font-fragment-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
        bengali: ["var(--font-hind-siliguri)", "var(--font-inter)", "sans-serif"],
      },
      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1rem" }],
      },
      spacing: {
        "12.5": "3.125rem",
        "18": "4.5rem",
      },
      opacity: {
        "8": "0.08",
        "12": "0.12",
        "15": "0.15",
        "35": "0.35",
        "55": "0.55",
        "85": "0.85",
        "92": "0.92",
      },
      colors: {
        canvas: "rgb(var(--rgb-canvas) / <alpha-value>)",
        surface: "rgb(var(--rgb-surface) / <alpha-value>)",
        "surface-2": "rgb(var(--rgb-surface-2) / <alpha-value>)",
        line: "rgb(var(--rgb-line) / <alpha-value>)",
        "line-2": "rgb(var(--rgb-line-2) / <alpha-value>)",
        fg: "rgb(var(--rgb-fg) / <alpha-value>)",
        "fg-muted": "rgb(var(--rgb-fg-muted) / <alpha-value>)",
        accent: "rgb(var(--rgb-accent) / <alpha-value>)",
        flag: "rgb(var(--rgb-flag) / <alpha-value>)",
        info: "rgb(var(--rgb-info) / <alpha-value>)",
        lime: "rgb(var(--rgb-lime) / <alpha-value>)",
        "lime-dim": "rgb(var(--rgb-lime-dim) / <alpha-value>)",
        ink: "#11140d",
        /* Legacy tokens preserved for authenticated Supabase workspace screens */
        ivory: {
          50: "#FCFCFA",
          100: "#F6F7F1",
          200: "#ECEEE3",
          300: "#E6E8DD",
        },
        navy: {
          950: "#101309",
          900: "#11140D",
          800: "#1B2013",
          700: "#252C1B",
          600: "#3A442C",
        },
        slateLegal: {
          700: "#3F4A17",
          600: "#5E6553",
          500: "#747C67",
          400: "#98A086",
        },
        emeraldBrand: {
          700: "#3D5507",
          600: "#4E6B0A",
          500: "#63870E",
          100: "#EDF8BC",
          50: "#F6F7F1",
        },
        gold: {
          600: "#9C4A1E",
          500: "#C5A46D",
          400: "#E8834A",
          100: "#FAF4E8",
        },
        chamber: {
          950: "#101309",
          900: "#11140D",
          800: "#1B2013",
          700: "#252C1B",
          600: "#4E6B0A",
          500: "#5E800D",
          400: "#8AB620",
          300: "#BCE52F",
          200: "#CDF447",
          100: "#EDF8BC",
          50: "#F6F7F1",
        },
      },
      boxShadow: {
        editorial: "0 1px 2px -1px rgba(17, 20, 13, 0.08), 0 12px 32px -12px rgba(17, 20, 13, 0.12)",
        "editorial-lg": "0 2px 4px -2px rgba(17, 20, 13, 0.2), 0 40px 90px -30px rgba(17, 20, 13, 0.45)",
      },
      transitionTimingFunction: {
        expo: "cubic-bezier(0.16, 1, 0.3, 1)",
        ref: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
