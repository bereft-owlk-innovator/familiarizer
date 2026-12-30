"use strict";

(() => {
  const paths = {
    qr: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM21 14v4m-7 3h3m4 0h-.1",
    camera: "M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
    close: "M6 6l12 12M18 6 6 18",
    ok: "M4 12l5 5L20 6",
    error: "M12 8v5m0 4v.1M12 2 1 21h22z"
  };
  const icon = name => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
  const button = (name, label) => `<button class="icon-btn" data-mode="${name}" aria-label="${label}">${icon(name)}</button>`;
  const dialog = document.createElement("dialog");
  dialog.className = "qr-dialog";
  dialog.setAttribute("aria-label", "Перенос прогресса");
  dialog.innerHTML = `<div class="qr-tools">
    ${button("qr", "Показать QR-код")}${button("camera", "Сканировать QR-код")}
    ${button("close", "Закрыть")}
    </div><div class="qr-stage"></div><progress hidden></progress>`;
  document.body.append(dialog);
  const stage = dialog.querySelector(".qr-stage");
  const meter = dialog.querySelector("progress");
  const open = document.querySelector(".qr-open");
  open.innerHTML = icon("qr");

  const libraries = new Map();
  function load(name) {
    if (!libraries.has(name)) libraries.set(name, new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "template/vendor/" + name + ".js";
      script.onload = resolve;
      script.onerror = () => { libraries.delete(name); reject(); };
      document.head.append(script);
    }));
    return libraries.get(name);
  }

  let generation = 0, stream, timer, transfer, receive;
  function reset(mode) {
    generation++;
    clearTimeout(timer);
    stream?.getTracks().forEach(track => track.stop());
    stream = null;
    stage.replaceChildren();
    meter.hidden = true;
    for (const btn of dialog.querySelectorAll(".qr-tools button:not(:last-child)")) {
      btn.setAttribute("aria-pressed", btn.dataset.mode === mode);
    }
    return generation;
  }
  function status(name, label) {
    reset();
    stage.innerHTML = icon(name);
    stage.setAttribute("role", "status");
    stage.setAttribute("aria-label", label);
    stage.style.color = name === "ok" ? "var(--green-dark)" : "var(--red)";
  }
  function progress(value) {
    meter.hidden = false;
    meter.value = value;
  }
  function draw(text) {
    const code = qrcode(0, "M");
    code.addData(text);
    code.make();
    const canvas = document.createElement("canvas");
    const size = code.getModuleCount();
    canvas.width = canvas.height = (size + 8) * 6;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "black";
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      if (code.isDark(y, x)) ctx.fillRect((x + 4) * 6, (y + 4) * 6, 6, 6);
    }
    return canvas;
  }
  async function show(id) {
    const [texts] = await Promise.all([transfer.encode(), load("qrcode")]);
    if (id !== generation) return;
    const frames = texts.map(draw);
    function display(i) {
      stage.replaceChildren(frames[i]);
      if (frames.length > 1) {
        progress((i + 1) / frames.length);
        timer = setTimeout(() => display((i + 1) % frames.length), 1600);
      }
    }
    display(0);
  }

  const buffer = document.createElement("canvas");
  const ctx = buffer.getContext("2d", {willReadFrequently: true});
  async function scan(source, width, height, id) {
    const scale = Math.min(1, 1440 / Math.max(width, height));
    buffer.width = Math.round(width * scale);
    buffer.height = Math.round(height * scale);
    ctx.drawImage(source, 0, 0, buffer.width, buffer.height);
    const image = ctx.getImageData(0, 0, buffer.width, buffer.height);
    const code = jsQR(image.data, image.width, image.height, {inversionAttempts: "dontInvert"});
    if (!code) return false;
    const result = await receive(code.data);
    if (id !== generation) return true;
    if (!result.data) {
      progress(result.fraction);
      return true;
    }
    transfer.apply(result.data);
    status("ok", "Прогресс перенесён");
    renderCatalog();
    practiceMeter.refresh();
    timer = setTimeout(() => dialog.close(), 900);
    return true;
  }
  async function camera(id) {
    await load("jsQR");
    if (id !== generation) return;
    const media = await navigator.mediaDevices.getUserMedia({
      video: {facingMode: {ideal: "environment"}, width: {ideal: 1280}}, audio: false
    });
    if (id !== generation) return media.getTracks().forEach(track => track.stop());
    stream = media;
    const video = document.createElement("video");
    video.muted = video.playsInline = true;
    video.srcObject = media;
    stage.append(video);
    await video.play();
    async function next() {
      if (id !== generation) return;
      try {
        if (video.readyState >= 2) await scan(video, video.videoWidth, video.videoHeight, id);
        if (id === generation) timer = setTimeout(next, 180);
      } catch { if (id === generation) status("error", "Ошибка сканирования"); }
    }
    next();
  }
  async function run(mode) {
    const id = reset(mode);
    stage.removeAttribute("aria-label");
    stage.removeAttribute("role");
    try {
      transfer ??= progressTransfer(chapterStats, chapterKey, localStorage);
      receive ??= transfer.receiver();
      if (mode === "qr") await show(id);
      if (mode === "camera") await camera(id);
    } catch { if (id === generation) status("error", "Ошибка переноса"); }
  }
  open.onclick = () => {
    dialog.showModal();
    run("qr");
  };
  dialog.querySelector(".qr-tools").onclick = e => {
    const mode = e.target.closest("button")?.dataset.mode;
    if (mode === "close") dialog.close();
    else if (mode) run(mode);
  };
  dialog.onclose = () => { reset(); receive = null; };
  window.addEventListener("pagehide", () => { reset(); dialog.close(); });
})();
