"use strict";

(async () => {
  const id = new URLSearchParams(location.search).get("id");
  if (!Object.hasOwn(adapters, id)) {
    location.replace("index.html");
    return;
  }
  document.body.dataset.adapter = id;
  const folder = `adapters/${id}`;
  const load = src => new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.body.append(script);
  });

  await load("template/js/adapter.js");
  await load("template/js/tasks.js");
  if (adapters[id].geometry) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = folder + "/geometry.css";
    document.head.append(link);
    await load(folder + "/geometry.js");
  }
  await load(folder + "/content.js");
  await load("template/js/exercises.js");
})().catch(error => {
  console.error(error);
  document.getElementById("content").innerHTML =
    'Не удалось загрузить главу. <a href="index.html">Реестр адаптеров</a>';
});
