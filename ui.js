/* =========================================================
   全局互动反馈：合成音效 + 点击涟漪
   所有声音由 Web Audio 在本地合成，不依赖外部音频文件。
   ========================================================= */

(() => {
  "use strict";

  const InteractiveSelector = [
    "button:not([disabled])",
    "a[href]",
    "[role='button']:not([aria-disabled='true'])",
    ".card",
    ".memory-star",
    ".game-gift",
    ".game-chest",
    ".game-clue",
    ".game-exit",
    ".game-lock__key"
  ].join(",");

  const rippleLayer = document.createElement("div");
  rippleLayer.className = "ui-ripple-layer";
  rippleLayer.setAttribute("aria-hidden", "true");
  document.body.appendChild(rippleLayer);

  let audioContext = null;
  let master = null;
  let muted = false;

  const rippleColors = {
    star: "#ffd9a7",
    tap: "#ffd2e9",
    page: "#ffe6c9",
    back: "#d9c8ff",
    start: "#ffbfe1",
    gift: "#ff9dcd",
    chest: "#ffd08b",
    clue: "#ffd5ee",
    key: "#ffc7e8",
    clear: "#d7bed8",
    unlock: "#ffe3ad",
    hint: "#ffd2e9",
    film: "#ffe7c1",
    error: "#ff8f9d"
  };

  function getInteractive(target) {
    if (!target || !(target instanceof Element)) return null;
    const element = target.closest(InteractiveSelector);
    if (!element) return null;
    if (element.disabled || element.getAttribute("aria-disabled") === "true") return null;
    return element;
  }

  function typeFor(element) {
    if (!element) return "tap";
    const explicit = element.getAttribute("data-sfx");
    if (explicit) return explicit;

    if (element.closest("#backToCard, .album-close, .game-close, #gameIntroBack, #giftModalClose, #lockClose, #filmClose, #filmReturn, #filmBackToTree")) return "back";
    if (element.closest("#replayGuide, .game-hint")) return "hint";
    if (element.closest("#openCard, .memory-star, #memoryStarFilm")) return "star";
    if (element.closest(".album-nav, .album-cover__open")) return "page";
    if (element.closest(".game-start")) return "start";
    if (element.closest(".game-gift")) return "gift";
    if (element.closest(".game-chest")) return "chest";
    if (element.closest(".game-clue")) return "clue";
    if (element.closest(".game-lock__key")) return "key";
    if (element.closest(".game-lock__clear")) return "clear";
    if (element.closest(".game-lock__submit, #gameCompleteReturn")) return "unlock";
    if (element.closest(".game-hint")) return "hint";
    if (element.closest(".game-close, .album-close, #gameIntroBack, #giftModalClose, #lockClose, #filmClose, #filmReturn, #filmBackToTree")) return "back";
    if (element.closest("#filmReplay, .film-replay")) return "page";
    return "tap";
  }

  function ensureAudio() {
    if (typeof window.AudioContext !== "function" && typeof window.webkitAudioContext !== "function") {
      return null;
    }
    if (!audioContext) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      audioContext = new Ctor();
      master = audioContext.createGain();
      master.gain.value = 0.5;
      const compressor = audioContext.createDynamicsCompressor();
      compressor.threshold.value = -22;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.24;
      master.connect(compressor);
      compressor.connect(audioContext.destination);
    }
    if (audioContext.state === "suspended") {
      audioContext.resume().catch(() => {});
    }
    return audioContext;
  }

  function tone(frequency, delay, duration, type, gain, endFrequency) {
    if (!audioContext || muted) return;
    const start = audioContext.currentTime + 0.006 + delay;
    const oscillator = audioContext.createOscillator();
    const envelope = audioContext.createGain();
    oscillator.type = type || "sine";
    oscillator.frequency.setValueAtTime(Math.max(20, frequency), start);
    if (endFrequency) {
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), start + duration);
    }
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain || 0.04), start + 0.014);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(envelope);
    envelope.connect(master);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.035);
  }

  function noise(delay, duration, gain, frequency) {
    if (!audioContext || muted) return;
    const start = audioContext.currentTime + 0.006 + delay;
    const length = Math.max(1, Math.floor(audioContext.sampleRate * duration));
    const buffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }
    const source = audioContext.createBufferSource();
    const filter = audioContext.createBiquadFilter();
    const envelope = audioContext.createGain();
    source.buffer = buffer;
    filter.type = "bandpass";
    filter.frequency.value = frequency || 1400;
    filter.Q.value = 0.7;
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain || 0.025), start + 0.02);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(filter);
    filter.connect(envelope);
    envelope.connect(master);
    source.start(start);
    source.stop(start + duration);
  }

  function chime(frequencies, delay, duration, gain, type) {
    frequencies.forEach(function (frequency, index) {
      tone(frequency, delay + index * 0.058, duration, type || "sine", gain || 0.038);
    });
  }

  function play(type) {
    ensureAudio();
    if (!audioContext || muted) return;
    switch (type) {
      case "star":
        chime([1046.5, 1318.5, 1568, 2093], 0, 0.46, 0.032, "sine");
        tone(2637, 0.09, 0.35, "sine", 0.012);
        noise(0.02, 0.22, 0.012, 2600);
        break;
      case "page":
        noise(0, 0.24, 0.028, 1150);
        tone(392, 0.01, 0.14, "triangle", 0.035);
        tone(523, 0.07, 0.16, "triangle", 0.025);
        break;
      case "back":
        tone(392, 0, 0.18, "sine", 0.03);
        tone(293.7, 0.08, 0.26, "sine", 0.026);
        break;
      case "start":
        chime([523.3, 659.3, 784, 1046.5], 0, 0.52, 0.042, "triangle");
        noise(0.05, 0.42, 0.012, 1800);
        break;
      case "gift":
        chime([880, 1108.7, 1318.5, 1760], 0, 0.45, 0.038, "sine");
        noise(0.04, 0.3, 0.017, 2500);
        break;
      case "chest":
        tone(110, 0, 0.23, "triangle", 0.06, 70);
        chime([523.3, 784, 1046.5], 0.05, 0.4, 0.034);
        noise(0.02, 0.2, 0.014, 900);
        break;
      case "clue":
        chime([1568, 2093, 2637], 0, 0.32, 0.028);
        noise(0.015, 0.16, 0.01, 3000);
        break;
      case "key":
        tone(760, 0, 0.07, "sine", 0.03);
        tone(1140, 0.025, 0.05, "sine", 0.012);
        break;
      case "clear":
        tone(420, 0, 0.07, "triangle", 0.025);
        break;
      case "unlock":
        chime([523.3, 659.3, 784, 1046.5, 1318.5], 0, 0.6, 0.043, "triangle");
        noise(0.05, 0.42, 0.02, 1700);
        break;
      case "error":
        tone(220, 0, 0.17, "sawtooth", 0.022, 164);
        tone(155, 0.13, 0.24, "sawtooth", 0.018, 120);
        break;
      case "hint":
        chime([783.99, 1046.5, 1318.5], 0, 0.32, 0.028);
        break;
      case "film":
        chime([261.63, 329.63, 392, 523.25], 0, 1.1, 0.032, "triangle");
        noise(0.05, 0.8, 0.012, 600);
        break;
      case "tap":
      default:
        tone(720, 0, 0.08, "sine", 0.028, 760);
        tone(1080, 0.02, 0.055, "sine", 0.01);
        break;
    }
  }

  function ripple(x, y, type) {
    const color = rippleColors[type] || rippleColors.tap;
    const span = document.createElement("span");
    span.className = "ui-ripple ui-ripple--" + type;
    span.style.left = x + "px";
    span.style.top = y + "px";
    span.style.setProperty("--ripple-color", color);
    rippleLayer.appendChild(span);
    window.setTimeout(function () {
      span.remove();
    }, 1000);
  }

  function activate(element, x, y) {
    const type = typeFor(element);
    ensureAudio();
    play(type);
    ripple(x, y, type);
    if (navigator.vibrate) {
      try { navigator.vibrate(type === "star" || type === "gift" ? 8 : 5); } catch (error) {}
    }
  }

  document.addEventListener("pointerdown", function (event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const element = getInteractive(event.target);
    if (!element) return;
    activate(element, event.clientX, event.clientY);
  }, true);

  document.addEventListener("click", function (event) {
    if (event.detail !== 0) return;
    const element = getInteractive(event.target);
    if (!element) return;
    const rect = element.getBoundingClientRect();
    activate(element, rect.left + rect.width / 2, rect.top + rect.height / 2);
  }, true);

  window.XmasUI = {
    play: function (type) { ensureAudio(); play(type); },
    ripple: ripple,
    typeFor: typeFor,
    setMuted: function (value) { muted = Boolean(value); },
    isMuted: function () { return muted; }
  };
})();
