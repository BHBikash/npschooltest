export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#6B4423",
          dark: "#4A2E1A",
          light: "#B08968"
        },
        surface: {
          light: "#FFFFFF",
          dark: "#2A1F18"
        },
        background: {
          light: "#FAF6F1",
          dark: "#1C1410"
        },
        text: {
          light: "#3A2A1E",
          dark: "#F0E6DA",
          "muted-light": "#7A6A5C",
          "muted-dark": "#A0907E"
        },
        accent: {
          DEFAULT: "#C89B5C",
          text: "#8A6420" // darker gold for text on light backgrounds (passes the 4.5:1 contrast rule)
        },
        border: {
          light: "#B08968",
          dark: "#4A3B2E"
        }
      },
      fontFamily: {
        heading: ["Merriweather", "serif"],
        body: ["Inter", "sans-serif"],
        bengali: ["Noto Sans Bengali", "sans-serif"]
      },
      fontSize: {
        h1: ["2.25rem", { fontWeight: "700" }],
        h2: ["1.75rem", { fontWeight: "700" }],
        h3: ["1.375rem", { fontWeight: "600" }],
        body: ["1rem", { fontWeight: "400" }],
        small: ["0.875rem", { fontWeight: "400" }],
        ticker: ["0.9375rem", { fontWeight: "500" }]
      }
    }
  },
  plugins: []
};