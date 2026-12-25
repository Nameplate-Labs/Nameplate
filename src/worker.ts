import { auth, currentUser, type User } from "./auth";
import { html, profile } from "./html";
import { TYPES } from "./types";
import { isAllowedName, normalizeName } from "../shared/reserved";

interface Page { name: string; user_id: string; type: string; draft: string; published: string | null }

const json = (body: unknown, status = 200) => Response.json(body, { status });
const notFound = () => html('<title>Not found | Nameplate</title><link rel="stylesheet" href="/comic.css"><meta name="robots" content="noindex"><h1>Page not found</h1><a href="/">Home</a>', 404);
const page = (env: Env, name: string) => env.DB.prepare("SELECT * FROM pages WHERE name = ?").bind(name).first<Page>();

const claimForm = () => html(`<title>Pick your name | Nameplate</title><link rel="stylesheet" href="/comic.css"><meta name="robots" content="noindex">
<h1>Pick your name</h1><form id="f"><input name="n" required pattern="[a-z0-9][a-z0-9_\\-]{2,19}"> <button>Claim</button></form><p id="m"></p>
<script>f.onsubmit=async e=>{e.preventDefault();const r=await fetch("/api/claim",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({name:f.n.value})});const d=await r.json();if(r.ok)location="/editor/"+d.name;else m.textContent=d.error}</script>`);

async function api(req: Request, env: Env, url: URL, user: User | null) {
  if (!user) return json({ error: "Sign in first" }, 401);
  if (req.headers.get("origin") !== url.origin) return json({ error: "Forbidden" }, 403);
  const raw = await req.text();
  if (raw.length > 200_000) return json({ error: "Page is too large" }, 413);
  let body: any;
  try { body = JSON.parse(raw); } catch { return json({ error: "Bad request" }, 400); }

  if (url.pathname === "/api/claim" && req.method === "POST") {
    const name = normalizeName(body?.name);
    if (!isAllowedName(name)) return json({ error: "That name is not allowed" }, 400);
    const data = JSON.stringify(TYPES.cardinal.validate(TYPES.cardinal.starter(name)));
    try {
      await env.DB.prepare("INSERT INTO pages (name, user_id, type, draft) VALUES (?, ?, 'cardinal', ?)").bind(name, user.id, data).run();
    } catch { return json({ error: "Name taken, or you already have a page" }, 409); }
    return json({ name });
  }

  const [, name, action] = url.pathname.match(/^\/api\/page\/([a-z0-9_-]+)(\/publish)?$/) ?? [];
  const row = name ? await page(env, name) : null;
  if (!row || row.user_id !== user.id) return json({ error: "Not found" }, 404);
  if (action && req.method === "POST") {
    await env.DB.prepare("UPDATE pages SET published = draft WHERE name = ?").bind(name).run();
    return json({ ok: true });
  }
  if (!action && req.method === "PUT") {
    let data: unknown;
    try { data = TYPES[row.type].validate(body); } catch (e) { return json({ error: (e as Error).message }, 400); }
    await env.DB.prepare("UPDATE pages SET draft = ? WHERE name = ?").bind(JSON.stringify(data), name).run();
    return json({ ok: true });
  }
  return json({ error: "Not found" }, 404);
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname.startsWith("/auth/")) return (await auth(req, env, url)) ?? notFound();
    const user = await currentUser(req, env);
    if (url.pathname.startsWith("/api/")) return api(req, env, url, user);

    if (url.pathname === "/robots.txt") return new Response(`User-agent: *\nDisallow: /editor\nSitemap: ${url.origin}/sitemap.xml\n`);
    if (url.pathname === "/sitemap.xml") {
      const { results } = await env.DB.prepare("SELECT name FROM pages WHERE published IS NOT NULL").all<{ name: string }>();
      const urls = ["", ...results.map(r => r.name)].map(n => `<url><loc>${url.origin}/${n}</loc></url>`).join("");
      return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, { headers: { "content-type": "application/xml" } });
    }

    const [, editing, name] = url.pathname.match(/^\/(editor\/)?([a-z0-9_-]+)\/?$/) ?? [];
    if (url.pathname === "/editor" || editing) {
      if (!user) return Response.redirect(`${url.origin}/auth/login`, 302);
      if (!editing) {
        const mine = await env.DB.prepare("SELECT name FROM pages WHERE user_id = ?").bind(user.id).first<{ name: string }>();
        return mine ? Response.redirect(`${url.origin}/editor/${mine.name}`, 302) : claimForm();
      }
    }
    const row = name ? await page(env, name) : null;
    if (!row || (editing && row.user_id !== user?.id)) return notFound();
    const data = editing ? row.draft : row.published;
    return data ? profile(TYPES[row.type], name, JSON.parse(data), url.origin, !!editing) : notFound();
  }
};
