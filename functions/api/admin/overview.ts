import { Env, json, requireAdmin, unauthorized } from "./_auth";
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!await requireAdmin(request, env)) return unauthorized();
  const [total, fresh, contacted, converted] = await Promise.all([
    env.DB.prepare("SELECT COUNT(*) AS n FROM leads").first<{n:number}>(),
    env.DB.prepare("SELECT COUNT(*) AS n FROM leads WHERE status = 'new'").first<{n:number}>(),
    env.DB.prepare("SELECT COUNT(*) AS n FROM leads WHERE status = 'contacted'").first<{n:number}>(),
    env.DB.prepare("SELECT COUNT(*) AS n FROM leads WHERE status = 'converted'").first<{n:number}>()
  ]);
  return json({ total: total?.n ?? 0, new: fresh?.n ?? 0, contacted: contacted?.n ?? 0, converted: converted?.n ?? 0 });
};
