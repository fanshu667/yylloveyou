/* =========================================================
   第五幕：我们的故事 · 胶片结尾
   27 张照片来自用户提供的素材，编号 01.jpg 到 27.jpg
   ========================================================= */

(() => {
  "use strict";

  const filmScene = document.getElementById("filmScene");
  if (!filmScene) return;

  const filmTrack = document.getElementById("filmTrack");
  const filmSnow = document.getElementById("filmSnow");
  const filmCounter = document.getElementById("filmCounter");
  const filmClose = document.getElementById("filmClose");
  const filmReturn = document.getElementById("filmReturn");
  const filmReplay = document.getElementById("filmReplay");
  const treeScene = document.getElementById("treeScene");
  const gameScene = document.getElementById("gameScene");
  const filmStar = document.getElementById("memoryStarFilm");
  const TOTAL = 27;

  let isOpen = false;
  let fromGame = false;
  let counterTimer = 0;
  let trackRaf = 0;
  let trackLast = 0;
  let trackOffset = 0;
  let trackStart = 0;
  let built = false;
  let frameIndex = 1;

  function buildFrames() {
    if (built || !filmTrack) return;
    built = true;
    const fragment = document.createDocumentFragment();
    for (let copy = 0; copy < 2; copy++) {
      for (let i = 0; i < TOTAL; i++) {
        const frame = document.createElement("figure");
        frame.className = "film-frame";
        frame.style.setProperty("--tilt", (Math.random() * 1.8 - 0.9).toFixed(2) + "deg");
        frame.style.setProperty("--sway-tilt", (Math.random() * 0.9 - 0.45).toFixed(2) + "deg");
        frame.style.setProperty("--sway-dur", (4.8 + Math.random() * 3.4).toFixed(2) + "s");
        frame.style.setProperty("--sway-delay", (-Math.random() * 7).toFixed(2) + "s");
        if (copy === 1) frame.setAttribute("aria-hidden", "true");

        const photo = document.createElement("div");
        photo.className = "film-frame__photo";
        const image = document.createElement("img");
        image.src = "film/" + String(i + 1).padStart(2, "0") + ".jpg";
        image.alt = copy === 0 ? "我们的回忆 " + String(i + 1).padStart(2, "0") : "";
        image.draggable = false;
        image.decoding = "async";
        image.loading = copy === 0 && i < 9 ? "eager" : "lazy";
        photo.appendChild(image);

        const number = document.createElement("span");
        number.className = "film-frame__no";
        number.textContent = String(i + 1).padStart(2, "0") + " / " + String(TOTAL);

        frame.appendChild(photo);
        frame.appendChild(number);
        fragment.appendChild(frame);
      }
    }
    filmTrack.appendChild(fragment);
  }

  function buildSnow() {
    if (!filmSnow) return;
    filmSnow.innerHTML = "";
    for (let i = 0; i < 46; i++) {
      const flake = document.createElement("span");
      flake.className = "film-snowflake";
      flake.style.setProperty("--left", (Math.random() * 100).toFixed(2) + "%");
      flake.style.setProperty("--size", (1.3 + Math.random() * 4.2).toFixed(2) + "px");
      flake.style.setProperty("--dur", (9 + Math.random() * 13).toFixed(1) + "s");
      flake.style.setProperty("--delay", (-Math.random() * 22).toFixed(1) + "s");
      flake.style.setProperty("--drift", (-38 + Math.random() * 76).toFixed(1) + "px");
      flake.style.setProperty("--opacity", (0.18 + Math.random() * 0.48).toFixed(2));
      flake.style.setProperty("--blur", (Math.random() > 0.82 ? 0.8 : 0.15) + "px");
      filmSnow.appendChild(flake);
    }
  }

  function startTrackMotion() {
    if (!filmTrack) return;
    stopTrackMotion();
    trackOffset = 0;
    trackStart = performance.now();
    trackLast = trackStart;
    filmTrack.style.transform = "translate3d(0, 0, 0)";
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function step(now) {
      if (!isOpen) return;
      const dt = Math.min(0.05, Math.max(0, (now - trackLast) / 1000));
      trackLast = now;
      const t = Math.max(0, (now - trackStart) / 1000);
      let speed;
      if (reduced) {
        speed = 12;
      } else {
        const attack = Math.min(1, t / 0.6);
        const smoothAttack = attack * attack * (3 - 2 * attack);
        const decay = Math.exp(-Math.max(0, t - 0.6) / 1.85);
        speed = 34 + 1160 * smoothAttack * decay;
      }
      trackOffset += speed * dt;
      const half = filmTrack.scrollWidth / 2;
      if (half > 0 && trackOffset >= half) trackOffset -= half;
      filmTrack.style.transform = "translate3d(" + (-trackOffset).toFixed(2) + "px, 0, 0)";
      trackRaf = window.requestAnimationFrame(step);
    }

    trackRaf = window.requestAnimationFrame(step);
  }

  function stopTrackMotion() {
    if (trackRaf) window.cancelAnimationFrame(trackRaf);
    trackRaf = 0;
    trackLast = 0;
  }

  function restartAnimation() {
    if (!filmScene) return;
    filmScene.classList.remove("is-playing");
    void filmScene.offsetWidth;
    filmScene.classList.add("is-playing");
  }

  function startCounter() {
    frameIndex = 1;
    if (filmCounter) filmCounter.textContent = "01";
    window.clearInterval(counterTimer);
    counterTimer = window.setInterval(function () {
      frameIndex += 1;
      if (frameIndex > TOTAL) frameIndex = 1;
      if (filmCounter) filmCounter.textContent = String(frameIndex).padStart(2, "0");
    }, 2800);
  }

  function stopCounter() {
    window.clearInterval(counterTimer);
    counterTimer = 0;
  }

  function open(source) {
    if (isOpen) return;
    buildFrames();

    const sourceIsGame = source === "game";
    if (!sourceIsGame) {
      if (!treeScene || !treeScene.classList.contains("is-active")) return;
      if (document.body.classList.contains("album-open") || document.body.classList.contains("game-open")) return;
    }

    isOpen = true;
    fromGame = sourceIsGame;
    document.body.classList.add("film-open");
    filmScene.classList.add("is-active");
    filmScene.setAttribute("aria-hidden", "false");

    if (fromGame) {
      if (gameScene) gameScene.setAttribute("inert", "");
    } else if (treeScene) {
      treeScene.setAttribute("inert", "");
    }

    restartAnimation();
    startTrackMotion();
    startCounter();
    window.setTimeout(function () {
      if (isOpen) filmClose.focus({ preventScroll: true });
    }, 450);
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    stopCounter();
    stopTrackMotion();
    filmScene.classList.remove("is-playing");
    filmScene.classList.remove("is-active");
    filmScene.setAttribute("aria-hidden", "true");
    document.body.classList.remove("film-open");

    if (fromGame) {
      if (gameScene) gameScene.removeAttribute("inert");
      fromGame = false;
      if (window.XmasGame && typeof window.XmasGame.close === "function") {
        window.XmasGame.close();
      }
      return;
    }

    if (treeScene) treeScene.removeAttribute("inert");
    if (filmStar) {
      window.setTimeout(function () {
        filmStar.focus({ preventScroll: true });
      }, 250);
    }
  }

  function replay() {
    if (!isOpen) return;
    restartAnimation();
    startTrackMotion();
    startCounter();
  }

  if (filmTrack) buildFrames();
  buildSnow();

  for (const trigger of document.querySelectorAll("[data-open-film]")) {
    trigger.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      open("tree");
    });
  }

  if (filmClose) filmClose.addEventListener("click", close);
  if (filmReturn) filmReturn.addEventListener("click", close);
  if (filmReplay) filmReplay.addEventListener("click", replay);

  document.addEventListener("keydown", function (event) {
    if (!isOpen) return;
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
  });

  window.XmasFilm = {
    open: open,
    close: close,
    replay: replay,
    isOpen: function () { return isOpen; }
  };
})();
