import { setupApp } from "./app";

const PORT = process.env.PORT || 3009;

async function startServer() {
  try {
    const app = await setupApp();

    app.listen(PORT, () => {
      console.log(`\x1b[36m[PerformanceService]\x1b[0m running on port ${PORT}`);
    });
  } catch (error) {
    console.error("\x1b[31m[PerformanceService]\x1b[0m Failed to start:", error);
    process.exit(1);
  }
}

startServer()
