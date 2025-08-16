import type { Config } from "tailwindcss"

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        background: {
          DEFAULT: "#0B1220",
          light: "#F8FAFC"
        },
        brand: {
          indigo: "#6366F1",
          emerald: "#10B981"
        }
      }
    }
  },
  plugins: [require("tailwindcss-animate")]
}
export default config
