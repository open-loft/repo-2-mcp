import { FastifyInstance } from "fastify";
import { z } from "zod";

import { runAnalysisPipeline } from "../modules/analysis/pipeline";

const schema = z.object({
  repoUrl: z.string().url(),
});

export default async function analyzeRoute(app: FastifyInstance) {
  app.post("/analyze", async (req) => {
    const body = schema.parse(req.body);

    const analysis = await runAnalysisPipeline(body.repoUrl);

    return {
      success: true,
      data: analysis,
    };
  });
}
