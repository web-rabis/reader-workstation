import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // base - раньше был захардкожен как литерал '/reader-workstation-v2/',
  // отдельно от VITE_APP_BASENAME (.env.production/.env.development),
  // которым уже управлялись router basename (main.tsx) и api-client.ts -
  // т.е. путь деплоя был прописан в двух местах, которые легко рассинхрони-
  // зировать. loadEnv читает тот же .env.*, что видит клиентский код через
  // import.meta.env (сам vite.config.ts выполняется в Node, где
  // import.meta.env недоступен) - теперь это один источник истины.
  const env = loadEnv(mode, process.cwd(), '');
  return {
    base: env.VITE_APP_BASENAME || '/',
    server: {
      host: "::",
      port: 8081,
      proxy: {
        '/sso/api': {
          target: 'http://localhost:8588',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/sso/, ''),
        },
        '/api': {
          target: 'http://localhost:8594',
          changeOrigin: true,
        }
      }
    },
    plugins: [
      react(),
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
