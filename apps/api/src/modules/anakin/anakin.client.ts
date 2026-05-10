import axios from "axios";

import { env } from "../../config/env";

export const anakin = axios.create({
  baseURL: env.ANAKIN_BASE_URL || "https://api.anakin.io/v1",
  timeout: 30_000,
  headers: {
    "X-API-Key": env.ANAKIN_API_KEY || "",
    "Content-Type": "application/json",
  },
});
