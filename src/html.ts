import type { ProfileType } from "./types/profile";

export const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

export const html = (body: string, status = 200, headers: Record<string, string> = {}) => new Response(
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${body}`,
  { status, headers: { "content-type": "text/html; charset=utf-8", ...headers } });

export function profile(type: ProfileType, name: string, data: unknown, origin: string, editing: boolean) {
  const desc = esc(type.description(data));
  const js = [...type.js, ...(editing ? type.editorJs : []), "/boot.js"];
  const state = JSON.stringify({ name, data, editing }).replace(/</g, "\\u003c");
  return html(`<title>${esc(name)} | Nameplate</title>
<meta name="description" content="${desc}">
${editing ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${origin}/${name}">
<meta property="og:title" content="${esc(name)} on Nameplate"><meta property="og:description" content="${desc}">`}
${type.css.map(h => `<link rel="stylesheet" href="${h}">`).join("")}
<div id="app">${type.seoHtml(data)}</div>
<script type="application/json" id="state">${state}</script>
${js.map(s => `<script src="${s}"></script>`).join("")}
<a href="/" style="position:fixed;left:12px;bottom:8px;z-index:20;font:11px system-ui,sans-serif;color:#85858a">Made with Nameplate</a>`, 200, editing ? { "cache-control": "no-store" } : undefined);
}
