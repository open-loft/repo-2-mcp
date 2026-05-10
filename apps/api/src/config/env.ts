import dotenv from "dotenv";

dotenv.config();

export const env = {
  PORT: Number(process.env.PORT || 8080),

  OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY!,
  OPENROUTER_MODEL: process.env.OPENROUTER_MODEL!,

  GITHUB_TOKEN: process.env.GITHUB_TOKEN!,

  ANAKIN_API_KEY: process.env.ANAKIN_API_KEY!,
  ANAKIN_BASE_URL: process.env.ANAKIN_BASE_URL!,
};
