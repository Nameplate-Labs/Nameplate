import { generateNId } from "./nid";

export interface User { id: string; n_id: string }

const cookie = (req: Request, key: string) => req.headers.get("cookie")?.match(new RegExp(`(?:^|; )${key}=([^;]+)`))?.[1];
const set = (key: string, value: string, age: number) => `${key}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`;
const go = (location: string, cookies: string[] = []) => {
  const h = new Headers({ location });
  cookies.forEach(c => h.append("set-cookie", c));
  return new Response(null, { status: 302, headers: h });
};

export async function currentUser(req: Request, env: Env): Promise<User | null> {
  const id = cookie(req, "session");
  return id ? env.DB.prepare("SELECT users.* FROM sessions JOIN users ON users.id = sessions.user_id WHERE sessions.id = ? AND expires > ?")
    .bind(id, Date.now()).first<User>() : null;
}

async function createUser(env: Env, id: string) {
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      await env.DB.prepare("INSERT INTO users (id, n_id) VALUES (?, ?)").bind(id, generateNId()).run();
      return;
    } catch (e) {
      const msg = (e as Error).message ?? "";
      if (msg.includes("users.id")) return;
      if (!msg.includes("users.n_id") || attempt === 4) throw e;
    }
  }
}

export async function auth(req: Request, env: Env, url: URL): Promise<Response | null> {
  const redirect_uri = `${url.origin}/auth/callback`;
  if (url.pathname === "/auth/login") {
    const state = crypto.randomUUID();
    const q = new URLSearchParams({ client_id: env.DISCORD_CLIENT_ID, redirect_uri, response_type: "code", scope: "identify", state });
    return go(`https://discord.com/oauth2/authorize?${q}`, [set("state", state, 600)]);
  }
  if (url.pathname === "/auth/logout" && req.method === "POST") {
    await env.DB.prepare("DELETE FROM sessions WHERE id = ?").bind(cookie(req, "session") ?? "").run();
    return go("/", [set("session", "", 0)]);
  }
  if (url.pathname !== "/auth/callback") return null;
  const state = url.searchParams.get("state");
  if (!state || state !== cookie(req, "state")) return new Response("Sign-in expired, try again.", { status: 400 });
  const token = await fetch("https://discord.com/api/oauth2/token", {
    method: "POST",
    body: new URLSearchParams({ client_id: env.DISCORD_CLIENT_ID, client_secret: env.DISCORD_CLIENT_SECRET, grant_type: "authorization_code", code: url.searchParams.get("code") ?? "", redirect_uri })
  }).then(r => r.json<{ access_token?: string }>());
  const me = await fetch("https://discord.com/api/users/@me", { headers: { authorization: `Bearer ${token.access_token}` } }).then(r => r.ok ? r.json<{ id?: string }>() : null);
  if (!me?.id) return new Response("Discord sign-in failed.", { status: 401 });
  const session = crypto.randomUUID(), age = 30 * 86400;
  await createUser(env, me.id);
  await env.DB.prepare("INSERT INTO sessions (id, user_id, expires) VALUES (?, ?, ?)").bind(session, me.id, Date.now() + age * 1000).run();
  return go("/editor", [set("session", session, age), set("state", "", 0)]);
}
