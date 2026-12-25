(() => {
  const { name, data, editing } = JSON.parse(document.getElementById("state").textContent);
  let timer;
  const send = (path, method, body) => fetch(path, { method, headers: { "content-type": "application/json" }, body });
  const skin = () => document.body.dataset.finish || data.skin;
  const store = cards => send(`/api/page/${name}`, "PUT", JSON.stringify({ skin: skin(), cards })).then(r => r.ok, () => false);
  window.Cardinal.create("#app", {
    ...data, key: name, editable: editing,
    onChange: editing ? cards => { clearTimeout(timer); timer = setTimeout(async () => { if (!await store(cards)) alert("Could not save your draft."); }, 800); } : undefined,
    onPublish: editing ? async cards => { clearTimeout(timer); return await store(cards) && (await send(`/api/page/${name}/publish`, "POST", "{}")).ok; } : undefined
  });
})();
