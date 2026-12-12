const js = require("@eslint/js");
const globals = require("globals");

module.exports = [
  { ignores: ["node_modules", "uploads", "backups"] },
  js.configs.recommended,
  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "commonjs",
      globals: { ...globals.node }
    },
    rules: {
      // Express error handlers must list all four parameters even when `next` is not used
      "no-unused-vars": ["warn", { argsIgnorePattern: "^(_|next)$", caughtErrors: "none" }]
    }
  }
];
