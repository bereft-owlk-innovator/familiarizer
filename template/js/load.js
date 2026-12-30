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
  document.getElementById("loading").textContent = `Загружаем главу «${adapters[id].title}»…`;
  const {scripts, styles} = chapterAssets(id);
  const load = src => new Promise((resolve, reject) => {
    const script = document.createElement("script");
    // Download in parallel and execute classic scripts in dependency order.
    script.async = false;
    script.src = src;
    script.onload = resolve;
    script.onerror = () => reject(new Error("Не загружен файл " + src));
    document.body.append(script);
  });

  for (const href of styles) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    document.head.append(link);
  }
  await Promise.all(scripts.map(load));
  if (typeof course === "undefined" || !tasks.length) throw new Error("Нет заданий для " + id);
  startExercises();
  document.body.removeAttribute("aria-busy");
})().catch(error => {
  console.error(error);
  document.body.removeAttribute("aria-busy");
  document.body.classList.add("load-error");
  document.getElementById("content").innerHTML = `
    <h2 class="ex-title">Не удалось загрузить главу</h2>
    <p>Проверьте соединение или попробуйте открыть главу ещё раз.</p>
    <div class="footer-nav-group">
      <button class="btn btn-primary" id="retry">Повторить</button>
      <a class="btn btn-secondary" href="index.html">Реестр фобий</a>
    </div>`;
  document.getElementById('retry').onclick = () => location.reload();
});
