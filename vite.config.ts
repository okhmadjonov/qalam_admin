import { fileURLToPath, URL } from "node:url";

import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

/**
 * Content-Security-Policy: brauzerga faqat o'z domenimizdan kelgan skript, stil,
 * rasm va so'rovlarga ruxsat berishni aytadi. XSS hujumlarining katta qismini to'sadi.
 * Faqat production build'ga qo'shiladi (dev rejimda Vite HMR inline skriptlar ishlatadi).
 * frame-ancestors kabi direktivalar meta orqali ishlamaydi, ular nginx sarlavhasida beriladi.
 */
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

function contentSecurityPolicy(): Plugin {
  return {
    name: "qalam-csp",
    apply: "build",
    transformIndexHtml(html) {
      return html.replace(
        "<head>",
        `<head>\n    <meta http-equiv="Content-Security-Policy" content="${CONTENT_SECURITY_POLICY}" />`,
      );
    },
  };
}

export default defineConfig({
  plugins: [react(), contentSecurityPolicy()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    port: 5174,
    strictPort: true,
    proxy: {
      // brauzer localhost:5174/api ga so'raydi, Vite uni Django'ga uzatadi.
      // Natijada admin va API bitta "sayt" bo'ladi: httpOnly cookie muammosiz ishlaydi, CORS kerak emas.
      "/api": { target: "http://127.0.0.1:8000" },
      "/media": { target: "http://127.0.0.1:8000" },
    },
  },
  preview: {
    port: 5174,
    proxy: {
      "/api": { target: "http://127.0.0.1:8000" },
      "/media": { target: "http://127.0.0.1:8000" },
    },
  },
  build: {
    sourcemap: false,
    rolldownOptions: {
      output: {
        // kutubxonalar alohida fayllarga ajraladi: ilova kodi o'zgarsa, ular brauzer keshida qoladi
        codeSplitting: {
          groups: [
            { name: "react", test: /node_modules[\\/](react|react-dom|scheduler|react-router)[\\/]/ },
            { name: "data", test: /node_modules[\\/](@tanstack|axios)[\\/]/ },
            { name: "forms", test: /node_modules[\\/](zod|react-hook-form|@hookform)[\\/]/ },
            { name: "vendor", test: /node_modules[\\/]/ },
          ],
        },
      },
    },
  },
});
