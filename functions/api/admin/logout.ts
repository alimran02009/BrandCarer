import { Env, json, originAllowed, requireAdmin, sha256 } from "./_auth";

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!originAllowed(request)) return json({ error: "Invalid request origin." }, 403);
  const admin = await requireAdmin(request, env);
  const token = request.headers.get("Cookie")?.split(";").map(v => v.trim()).find(v => v.startsWith("bc_admin="))?.slice(9);
  if (admin && token) await env.DB.prepare("DELETE FROM admin_sessions WHERE token_hash = ?").bind(await sha256(token)).run();
  return new Response(JSON.stringify({ ok: true }), {
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "Set-Cookie": "bc_admin=; HttpOnly; Secure; SameSite=Strict; Path=/api/admin; Max-Age=0" }
  });
};
