import app, { setupApp } from "./app";

const PORT = process.env.PORT || 3008;

async function startServer() {
  const expressApp = await setupApp();

  expressApp.listen(PORT, () => {
    console.log(`[AnalyticsService] running on port ${PORT}`);
  });
}

startServer();