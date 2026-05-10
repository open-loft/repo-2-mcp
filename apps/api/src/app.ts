import Fastify from "fastify";
import cors from "@fastify/cors";

import { logger } from "./config/logger";
import healthRoute from "./routes/health.route";
import analyzeRoute from "./routes/analyze.route";
import toolExecutionRoute from "./routes/tool-execution.route";

export async function buildApp() {
  const app = Fastify({
    loggerInstance: logger,
  });

  await app.register(cors, {
    origin: true,
  });

  app.register(healthRoute, {
    prefix: "/health",
  });

  app.register(analyzeRoute, {
    prefix: "/api",
  });

  app.register(toolExecutionRoute, {
    prefix: "/api",
  });

  return app;
}
