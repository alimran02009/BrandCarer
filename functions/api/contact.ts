interface Env { DB: D1Database; }
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.DB) return json({ error: 'Database is not configured yet.' }, 503);
  let body: Record<string, unknown>;
  try { body = await request.json() as Record<string, unknown>; } catch { return json({ error: 'Invalid request.' }, 400); }
  const name = String(body.name ?? '').trim();
  const email = String(body.email ?? '').trim().toLowerCase();
  const service = String(body.service ?? '').trim();
  const message = String(body.message ?? '').trim();
  if (name.length < 2 || name.length > 80) return json({ error: 'Please enter a valid name.' }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) return json({ error: 'Please enter a valid email.' }, 400);
  if (!service || service.length > 100 || message.length < 10 || message.length > 3000) return json({ error: 'Please complete all fields.' }, 400);
  try {
    await env.DB.prepare('INSERT INTO leads (name, email, service, message, status, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(name, email, service, message, 'new', new Date().toISOString()).run();
    return json({ ok: true, message: 'Inquiry received.' }, 201);
  } catch { return json({ error: 'Could not save your inquiry. Please try again later.' }, 500); }
};
