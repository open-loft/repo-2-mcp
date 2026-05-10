import { openrouter } from "./openrouter.service";

import { env } from "../config/env";

export async function runLLM(prompt: string) {
  const completion = await openrouter.chat.completions.create({
    model: env.OPENROUTER_MODEL,

    response_format: {
      type: "json_object",
    },

    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  return completion.choices[0].message.content;
}
