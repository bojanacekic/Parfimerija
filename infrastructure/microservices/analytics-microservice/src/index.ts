import app from "./app";

const PORT = process.env.PORT || 3008;

app.listen(PORT, () => {
  console.log(`\x1b[32m[AnalyticsService]\x1b[0m running on port ${PORT}`);
});