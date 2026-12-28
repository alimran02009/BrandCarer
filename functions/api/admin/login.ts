import { Env, json, originAllowed, sha256, verifyPassword } from "./_auth";

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.DB || !env.ADMIN_EMAIL || !env.ADMIN_PASSWORD_HASH) return json({ error: "Admin login is not configured." }, 503);
  if (!originAllowed(request)) return json({ error: "Invalid request origin." }, 403);
  let body: { email?: unknown; password?: unknown };
  try { body = await request.json(); } catch { return json({ error: "Invalid request." }, 400); }
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  if (email.length > 160 || password.length > 200) return json({ error: "Invalid email or password." }, 401);

  const recent = await env.DB.prepare(
    "SELECT COUNT(*) AS count FROM admin_login_attempts WHERE email = ? AND attempted_at >= ?"
  ).bind(email, new Date(Date.now() - 15 * 60 * 1000).toISOString()).first<{count:number}>();
  if ((recent?.count ?? 0) >= 8) return json({ error: "Too many attempts. Try again in 15 minutes." }, 429);

  const allowedEmail = email === env.ADMIN_EMAIL.trim().toLowerCase();
  const hashMatches = await verifyPassword(password, env.ADMIN_PASSWORD_HASH);

  // Temporary diagnostic: log booleans only; never log credentials or hashes.
  console.info("[BrandCarer admin diagnostic]", {
    hasDb: !!env.DB,
    hasAdminEmail: !!env.ADMIN_EMAIL,
    hasPasswordHash: !!env.ADMIN_PASSWORD_HASH,
    emailMatches: allowedEmail,
    passwordHashMatches: hashMatches,
    hashParts: env.ADMIN_PASSWORD_HASH.split("$").length
  });

  const valid = allowedEmail && hashMatches;
  await env.DB.prepare("INSERT INTO admin_login_attempts (email, success) VALUES (?, ?)")
    .bind(email || "unknown", valid ? 1 : 0).run();

  if (!valid) return json({ error: "Invalid email or password." }, 401);

  await env.DB.prepare("INSERT OR IGNORE INTO admins (email, password_hash) VALUES (?, ?)")
    .bind(env.ADMIN_EMAIL.trim().toLowerCase(), env.ADMIN_PASSWORD_HASH).run();
  const admin = await env.DB.prepare("SELECT id FROM admins WHERE email = ?")
    .bind(env.ADMIN_EMAIL.trim().toLowerCase()).first<{id:number}>();
  if (!admin) return json({ error: "Could not initialize owner account." }, 500);

  const tokenBytes = crypto.getRandomValues(new Uint8Array(32));
  const token = btoa(String.fromCharCode(...tokenBytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  const tokenHash = await sha256(token);
  const expires = new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString();
  await env.DB.prepare("INSERT INTO admin_sessions (token_hash, admin_id, expires_at) VALUES (?, ?, ?)")
    .bind(tokenHash, admin.id, expires).run();
  await env.DB.prepare("UPDATE admins SET last_login_at = ? WHERE id = ?")
    .bind(new Date().toISOString(), admin.id).run();

  return new Response(JSON.stringify({ ok: true, email: env.ADMIN_EMAIL }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "Set-Cookie": `bc_admin=${token}; HttpOnly; Secure; SameSite=Strict; Path=/api/admin; Max-Age=28800`
    }
  });
};
