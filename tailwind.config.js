export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        accent: "#e8390e",
        dark: "#0a0a0a",
        dark2: "#111111",
        dark3: "#1a1a1a",
      },
      fontFamily: {
        display: ["Bebas Neue", "cursive"],
        body: ["Barlow", "sans-serif"],
        condensed: ["Barlow Condensed", "sans-serif"],
      },
    },
  },
  plugins: [],
}
