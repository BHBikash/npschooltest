import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";

export default [
  { ignores: ["dist", "node_modules"] },
  js.configs.recommended,
  {
    files: ["**/*.{js,jsx}"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: { ...globals.browser },
      parserOptions: { ecmaFeatures: { jsx: true } }
    },
    plugins: { "react-hooks": reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // Components that are only used inside JSX (and `React` itself) start with a capital letter
      "no-unused-vars": ["warn", { varsIgnorePattern: "^[A-Z_]", caughtErrors: "none" }]
    }
  },
  {
    // Vite's build tools run in Node, not the browser
    files: ["*.config.js"],
    languageOptions: { globals: { ...globals.node } }
  }
];
