"use strict";

(async () => {
  const requested = new URLSearchParams(location.search).get("id");
  const id = Object.keys(adapters).find(key =>
    key === requested || adapters[key].previousId === requested
  );
  if (!Object.hasOwn(adapters, id)) {
    location.replace("index.html");
    return;
  }
  document.body.dataset.adapter = id;
  const folder = `adapters/${adapters[id].book}/${id}`;
  const load = src => new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = resolve;
    script.onerror = () => reject(new Error("Не загружен файл " + src));
    document.body.append(script);
  });

  const scripts = [load("template/js/adapter.js?v=2"), load("template/js/tasks.js")];
  if (adapters[id].geometry) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = folder + "/geometry.css";
    document.head.append(link);
    scripts.push(load(folder + "/geometry.js"));
  }
  await Promise.all(scripts);
  if (books[adapters[id].book].shared) await load(`adapters/${adapters[id].book}/shared.js`);
  await load(folder + "/content.js");
  if (typeof course === "undefined" || !tasks.length) throw new Error("Нет заданий для " + id);
  await load("template/js/exercises.js?v=2");
  startExercises();
  document.body.removeAttribute("aria-busy");
})().catch(error => {
  console.error(error);
  document.getElementById("content").innerHTML =
    'Не удалось загрузить главу. <button id="retry">Повторить</button> <a href="index.html">Реестр фобий</a>';
  document.getElementById('retry').onclick = () => location.reload();
});
