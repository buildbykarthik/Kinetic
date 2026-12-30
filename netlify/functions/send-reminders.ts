import { executeReminderDispatch } from "../../lib/server/sendRemindersCore";

export default async function handler(req: Request): Promise<Response> {
  const reqUrl = new URL(req.url);
  const result = await executeReminderDispatch({
    authHeader: req.headers.get("authorization") || "",
    querySecret: reqUrl.searchParams.get("secret") || "",
    env: process.env,
  });

  return new Response(JSON.stringify(result.payload), {
    status: result.statusCode,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}
