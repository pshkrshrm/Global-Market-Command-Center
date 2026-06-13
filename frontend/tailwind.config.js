/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#111827",
        rise: "#0f9f6e",
        fall: "#dc2626"
      }
    }
  },
  plugins: []
};

