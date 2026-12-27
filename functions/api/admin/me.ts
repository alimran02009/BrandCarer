import { Env, json, requireAdmin, unauthorized } from "./_auth";
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const admin = await requireAdmin(request, env);
  return admin ? json({ authenticated: true, email: admin.email }) : unauthorized();
};
