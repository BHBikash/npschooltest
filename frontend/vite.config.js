import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173
    
  }
});

/* import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true, // Listens on all local IP addresses (0.0.0.0)
    allowedHosts: true, // Prevents "Invalid Host header" / "Blocked request" errors
  }
});
*/