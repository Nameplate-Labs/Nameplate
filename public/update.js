(async () => {
  const list = document.getElementById("list");
  const el = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
  try {
    const res = await fetch(list.dataset.src, { cache: "no-cache" });
    if (!res.ok) throw new Error(res.status);
    const { entries } = await res.json();
    list.replaceChildren(...entries.map(({ title, note, items }) => {
      const section = el("section", ""), ul = el("ul", "");
      ul.append(...items.map(i => el("li", i)));
      section.append(el("h2", title), el("small", note || ""), ul);
      return section;
    }));
  } catch {
    list.textContent = "This list could not be loaded. Refresh to try again.";
  }
})();
