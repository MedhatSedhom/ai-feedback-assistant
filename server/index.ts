import { createApp } from "./app";

try { process.loadEnvFile(".env"); } catch { /* no .env: demo mode */ }
const port = Number(process.env.PORT ?? 3001);
createApp().listen(port, () => {
  console.log(`API on http://localhost:${port} (${process.env.ANTHROPIC_API_KEY ? "Claude" : "demo"} mode)`);
});
