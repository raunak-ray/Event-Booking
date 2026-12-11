import app from "./app";
import { env } from "./config/env";

app.listen(env.PORT, () => {
  console.log(`API running on ${env.BASE_URL}`);
  console.log(`Health check: ${env.BASE_URL}/health`);
});
