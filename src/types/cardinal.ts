import { esc } from "../html";
import type { ProfileType } from "./profile";

export interface Image { url: string; path: string }
export type Back = { type: "text"; md: string } | ({ type: "image" } & Image) | { type: "default" };
export interface Card {
  id?: string;
  name: string;
  pill: string;
  hp?: string;
  art: string | Image;
  caption: string;
  moves: { name: string; value: string; text: string }[];
  footer: Record<string, string>;
  back: Back;
  cards?: Card[];
}
export interface Deck { skin: string; cards: Card[] }

const SKINS = ["Black", "Gold", "Silver", "Crimson", "Emerald", "Rosé", "Amethyst", "Comic"];
const DEPTH = 1;
const str = (v: unknown, max = 200) => String(v ?? "").slice(0, max);
const image = (o: any): Image => ({ url: str(o.url, 500), path: str(o.path, 500) });

function cards(list: unknown, depth: number, count: { n: number }): Card[] {
  if (!Array.isArray(list) || !list.length) throw new Error("A deck needs at least one card");
  return list.map((c: any): Card => {
    if (++count.n > 200) throw new Error("Too many cards");
    if (c.cards && depth >= DEPTH) throw new Error("Sections are nested too deeply");
    const b = c.back ?? {};
    return {
      id: /^[a-z0-9]{1,16}$/.test(c.id) ? c.id : undefined,
      name: str(c.name, 40) || "Untitled",
      pill: str(c.pill ?? (c.cards ? "Special" : "Standard"), 12),
      hp: c.hp == null ? undefined : str(c.hp, 6),
      art: typeof c.art === "object" && c.art ? image(c.art) : str(c.art, 8),
      caption: str(c.caption, 80),
      moves: (Array.isArray(c.moves) ? c.moves : []).slice(0, 4)
        .map((m: any) => ({ name: str(m.name, 40), value: str(m.value, 6), text: str(m.text) })),
      footer: Object.fromEntries(Object.entries(c.footer ?? {}).slice(0, 3).map(([k, v]) => [str(k, 20), str(v, 30)])),
      back: b.type === "text" ? { type: "text", md: str(b.md, 5000) }
        : b.type === "image" ? { type: "image", ...image(b) } : { type: "default" },
      cards: c.cards ? cards(c.cards, depth + 1, count) : undefined
    };
  });
}

const text = (list: Card[]): string => list.map(c => `<section><h2>${esc(c.name)}</h2><p>${esc(c.caption)}</p>`
  + (c.moves ?? []).map(m => `<p>${esc(m.name)}: ${esc(m.text)}</p>`).join("")
  + (c.back.type === "text" ? `<p>${esc(c.back.md)}</p>` : "") + text(c.cards ?? []) + `</section>`).join("");

const cardinal: ProfileType<Deck> = {
  css: ["/cardinal/cardinal.css"],
  js: ["/cardinal/cardinal.js"],
  editorJs: ["/cardinal/editor.js"],
  starter: name => ({ skin: "Black", cards: [{ name, art: name[0].toUpperCase(), caption: "New here", back: { type: "text", md: "Write about yourself." } }] }),
  validate: (data: any) => ({ skin: SKINS.includes(data?.skin) ? data.skin : "Black", cards: cards(data?.cards, 0, { n: 0 }) }),
  description: data => str(data.cards[0].caption, 150),
  seoHtml: data => text(data.cards)
};

export default cardinal;
