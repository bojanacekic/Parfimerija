import app, { setupApp } from "./app";

const PORT = process.env.PORT || 3007;

async function startServer() {
  const expressApp = await setupApp();

  expressApp.listen(PORT, () => {
    console.log(`\x1b[32m[SalesService]\x1b[0m running on port ${PORT}`);
  });
}

startServer();
