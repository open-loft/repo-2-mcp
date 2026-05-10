import { FastifyInstance } from "fastify";

export default async function healthRoute(app: FastifyInstance) {
  app.get("/", async () => {
    return {
      message: "I am watching you",
      status: 200,
    };
  });
}
