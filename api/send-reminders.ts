import type { IncomingMessage, ServerResponse } from "node:http";
import { executeReminderDispatch } from "../lib/server/sendRemindersCore";

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const reqUrl = new URL(req.url || "/", "http://localhost");
  const result = await executeReminderDispatch({
    authHeader: req.headers.authorization || "",
    querySecret: reqUrl.searchParams.get("secret") || "",
    env: process.env,
  });

  res.statusCode = result.statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(result.payload));
}
