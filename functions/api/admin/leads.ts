import { Env, json, originAllowed, requireAdmin, unauthorized } from "./_auth";

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!await requireAdmin(request, env)) return unauthorized();
  const result = await env.DB.prepare("SELECT id, name, email, service, message, status, created_at, updated_at FROM leads ORDER BY created_at DESC LIMIT 200").all();
  return json({ leads: result.results ?? [] });
};

export const onRequestPatch: PagesFunction<Env> = async ({ request, env }) => {
  if (!originAllowed(request)) return json({ error: "Invalid request origin." }, 403);
  if (!await requireAdmin(request, env)) return unauthorized();
  let body: { id?: unknown; status?: unknown };
  try { body = await request.json(); } catch { return json({ error: "Invalid request." }, 400); }
  const id = Number(body.id);
  const status = String(body.status ?? "");
  if (!Number.isInteger(id) || id < 1 || !["new", "contacted", "qualified", "converted", "archived"].includes(status)) {
    return json({ error: "Invalid lead or status." }, 400);
  }
  const result = await env.DB.prepare("UPDATE leads SET status = ?, updated_at = ? WHERE id = ?")
    .bind(status, new Date().toISOString(), id).run();
  if (!result.meta.changes) return json({ error: "Inquiry not found." }, 404);
  return json({ ok: true });
};
