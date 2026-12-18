/* =========================================================
   给一雨落的圣诞贺卡 · 交互与 Canvas 动画
   纯原生 JavaScript，无任何外部依赖
   ========================================================= */

(() => {
  "use strict";

  const $ = (selector, parent = document) => parent.querySelector(selector);
  const TAU = Math.PI * 2;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (min, max) => min + Math.random() * (max - min);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = () => window.innerWidth < 760;

  const intro = $("#intro");
  const treeScene = $("#treeScene");
  const openCardButton = $("#openCard");
  const backToCardButton = $("#backToCard");
  const replayGuideButton = $("#replayGuide");
  const transitionFlash = $("#transitionFlash");
  const treeStage = $("#treeStage");
  const treeCanvas = $("#treeCanvas");
  const loveMessage = $("#loveMessage");
  const guideLayer = $("#guideLayer");
  const guideSvg = $("#guideSvg");
  const guideCaption = $("#guideCaption");
  const guidePath = $("#guidePath");
  const guidePathGlow = $("#guidePathGlow");
  const guideMaskPath = $("#guideMaskPath");
  const guideParticles = $("#guideParticles");
  const guideEnd = $("#guideEnd");

  let isOpen = false;
  let openTimer = null;
  let stopTreeTimer = null;
  let focusTimer = null;

  /* =======================================================
     1. 夜空：星星、雪花、流星、点击星尘
     ======================================================= */

  const sky = {
    canvas: $("#sky"),
    ctx: null,
    w: 0,
    h: 0,
    dpr: 1,
    stars: [],
    flakes: [],
    sparks: [],
    shooting: null,
    nextShooting: 0,
    lastTime: 0,
    initialized: false,
  };

  function setupSky() {
    sky.ctx = sky.canvas.getContext("2d");
    resizeSky();
    sky.nextShooting = performance.now() + 1400;
    sky.initialized = true;
    requestAnimationFrame(drawSky);
  }

  function resizeSky() {
    if (!sky.ctx) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    sky.w = w;
    sky.h = h;
    sky.dpr = dpr;
    sky.canvas.width = Math.round(w * dpr);
    sky.canvas.height = Math.round(h * dpr);
    sky.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const starCount = Math.round(clamp((w * h) / 9500, 50, 180));
    const flakeCount = Math.round(clamp((w * h) / 19000, 24, 72)) * (reduceMotion ? 0.45 : 1);
    const palette = ["#fff8e8", "#ffe7c2", "#ffcee8", "#ffffff", "#d9fff1"];

    if (!sky.glowSprite) sky.glowSprite = createSnowGlowSprite();

    sky.stars = Array.from({ length: starCount }, () => ({
      x: rand(0, w),
      y: rand(0, h),
      r: rand(0.3, 1.35),
      alpha: rand(0.22, 0.76),
      phase: rand(0, TAU),
      speed: rand(0.35, 1.8),
      glow: Math.random() < 0.16,
      color: palette[Math.floor(rand(0, palette.length))],
    }));

    sky.flakes = Array.from({ length: flakeCount }, () => {
      const depth = rand(0.25, 1);
      return {
        x: rand(-10, w + 10),
        y: rand(-h, h),
        z: depth,
        r: lerp(0.75, 2.9, depth),
        vy: lerp(0.014, 0.075, depth),
        sway: rand(0.35, 1.1),
        phase: rand(0, TAU),
        alpha: lerp(0.2, 0.72, depth),
        glow: Math.random() < 0.34,
      };
    });
  }

  function drawSparkShape(ctx, x, y, radius, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -radius);
    ctx.quadraticCurveTo(radius * 0.10, -radius * 0.10, radius, 0);
    ctx.quadraticCurveTo(radius * 0.10, radius * 0.10, 0, radius);
    ctx.quadraticCurveTo(-radius * 0.10, radius * 0.10, -radius, 0);
    ctx.quadraticCurveTo(-radius * 0.10, -radius * 0.10, 0, -radius);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function createSnowGlowSprite() {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(255, 255, 255, 0.34)");
    gradient.addColorStop(0.32, "rgba(230, 244, 255, 0.13)");
    gradient.addColorStop(0.68, "rgba(208, 236, 255, 0.04)");
    gradient.addColorStop(1, "rgba(208, 236, 255, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    return canvas;
  }

  function drawSky(now) {
    if (!sky.initialized) return;
    const ctx = sky.ctx;
    const w = sky.w;
    const h = sky.h;
    const dt = Math.min(48, now - (sky.lastTime || now));
    sky.lastTime = now;
    const t = now * 0.001;

    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";

    // 背景星星
    for (const star of sky.stars) {
      const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * star.speed + star.phase));
      const alpha = star.alpha * twinkle;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = star.color;
      if (star.glow || star.r > 1.05) {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r * 1.4, 0, TAU);
        ctx.fill();
        const ray = star.r * 3.4 * twinkle;
        ctx.globalAlpha = alpha * 0.42;
        ctx.strokeStyle = star.color;
        ctx.lineWidth = 0.55;
        ctx.beginPath();
        ctx.moveTo(star.x - ray, star.y);
        ctx.lineTo(star.x + ray, star.y);
        ctx.moveTo(star.x, star.y - ray);
        ctx.lineTo(star.x, star.y + ray);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, TAU);
        ctx.fill();
      }
    }

    // 自然飘落的雪
    for (const flake of sky.flakes) {
      flake.y += flake.vy * dt;
      flake.x += Math.sin(t * flake.sway + flake.phase) * 0.013 * dt;
      flake.x += 0.0035 * dt * flake.z;

      if (flake.y > h + 8) {
        flake.y = -8;
        flake.x = rand(-10, w + 10);
      }
      if (flake.x > w + 12) flake.x = -12;
      if (flake.x < -12) flake.x = w + 12;

      const flicker = 0.82 + 0.18 * Math.sin(t * 1.7 + flake.phase);
      ctx.globalAlpha = flake.alpha * flicker;
      ctx.fillStyle = "#f7fbff";
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.r, 0, TAU);
      ctx.fill();

      if (flake.glow && flake.r > 1.85) {
        const glowRadius = flake.r * 5.4;
        ctx.globalAlpha = flicker * 0.72;
        ctx.drawImage(
          sky.glowSprite,
          flake.x - glowRadius,
          flake.y - glowRadius,
          glowRadius * 2,
          glowRadius * 2
        );
      }
    }

    // 点击贺卡时炸开的一捧星尘
    for (let i = sky.sparks.length - 1; i >= 0; i--) {
      const spark = sky.sparks[i];
      spark.life -= dt;
      if (spark.life <= 0) {
        sky.sparks.splice(i, 1);
        continue;
      }
      spark.x += spark.vx * dt;
      spark.y += spark.vy * dt;
      spark.vy += 0.00013 * dt;
      spark.vx *= Math.pow(0.988, dt / 16);
      spark.rotation += spark.spin * dt;
      const progress = spark.life / spark.maxLife;
      const alpha = Math.sin(Math.PI * progress) * 0.95;
      drawSparkShape(
        ctx,
        spark.x,
        spark.y,
        spark.size * (0.65 + progress * 0.75),
        spark.color,
        alpha
      );
    }

    // 偶尔划过夜空的流星
    if (!reduceMotion && !sky.shooting && now > sky.nextShooting) {
      sky.shooting = {
        x: rand(w * 0.12, w * 0.88),
        y: rand(h * 0.08, h * 0.38),
        vx: -rand(0.18, 0.34),
        vy: rand(0.055, 0.11),
        life: 0,
        maxLife: rand(650, 980),
      };
      sky.nextShooting = now + rand(7600, 14500);
    }

    if (sky.shooting) {
      const shooting = sky.shooting;
      shooting.life += dt;
      shooting.x += shooting.vx * dt;
      shooting.y += shooting.vy * dt;
      const progress = shooting.life / shooting.maxLife;
      if (progress >= 1) {
        sky.shooting = null;
      } else {
        const speed = Math.hypot(shooting.vx, shooting.vy);
        const nx = shooting.vx / speed;
        const ny = shooting.vy / speed;
        const tail = 120;
        const fade = Math.sin(Math.PI * progress) * 0.85;
        const gradient = ctx.createLinearGradient(
          shooting.x,
          shooting.y,
          shooting.x - nx * tail,
          shooting.y - ny * tail
        );
        gradient.addColorStop(0, "rgba(255, 249, 235, " + fade + ")");
        gradient.addColorStop(0.3, "rgba(255, 207, 235, " + fade * 0.5 + ")");
        gradient.addColorStop(1, "rgba(255, 143, 205, 0)");
        ctx.globalAlpha = 1;
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(shooting.x, shooting.y);
        ctx.lineTo(shooting.x - nx * tail, shooting.y - ny * tail);
        ctx.stroke();
        drawSparkShape(ctx, shooting.x, shooting.y, 2.4, "#fff8ea", fade);
      }
    }

    updateGuideComets(now);

    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    requestAnimationFrame(drawSky);
  }

  function burst(x, y, amount = 52) {
    const colors = ["#ffd88b", "#fff4dd", "#ff9bd2", "#ff7b9e", "#adf3d7"];
    for (let i = 0; i < amount; i++) {
      const angle = rand(0, TAU);
      const speed = rand(0.06, 0.34);
      sky.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.05,
        life: rand(850, 1750),
        maxLife: 1750,
        size: rand(2.2, 5.8),
        color: colors[Math.floor(rand(0, colors.length))],
        rotation: rand(0, TAU),
        spin: rand(-0.005, 0.005),
      });
    }
  }

  /* =======================================================
     2. 贺卡装饰：卡内落雪、星星与爱心
     ======================================================= */

  function decorateCard() {
    const snowLayer = $("#cardSnow");
    const sparkleLayer = $("#cardSparkles");
    if (!snowLayer || !sparkleLayer) return;

    snowLayer.innerHTML = "";
    sparkleLayer.innerHTML = "";

    for (let i = 0; i < 17; i++) {
      const snow = document.createElement("i");
      snow.className = "card-snow";
      snow.style.setProperty("--left", rand(5, 95).toFixed(2) + "%");
      snow.style.setProperty("--size", rand(1.2, 3.2).toFixed(2) + "px");
      snow.style.setProperty("--dur", rand(6.5, 13).toFixed(2) + "s");
      snow.style.setProperty("--delay", (-rand(0, 13)).toFixed(2) + "s");
      snow.style.setProperty("--drift", rand(-28, 28).toFixed(1) + "px");
      snowLayer.appendChild(snow);
    }

    const glyphs = ["✦", "✧", "✦", "★", "♥", "✧"];
    const colors = ["#ffe5b2", "#ffc5e5", "#fff7e6", "#ff9acb", "#ffd995"];
    for (let i = 0; i < 31; i++) {
      const spark = document.createElement("i");
      const isHeart = i % 7 === 4 || i % 11 === 8;
      spark.className = "card-spark" + (isHeart ? " is-heart" : "");
      spark.textContent = isHeart ? "♥" : glyphs[Math.floor(rand(0, glyphs.length))];
      spark.style.setProperty("--left", rand(3, 97).toFixed(2) + "%");
      spark.style.setProperty("--top", rand(3, 97).toFixed(2) + "%");
      spark.style.setProperty("--size", rand(5, isHeart ? 10 : 13).toFixed(1) + "px");
      spark.style.setProperty("--dur", rand(2.3, 6.5).toFixed(2) + "s");
      spark.style.setProperty("--delay", (-rand(0, 6.5)).toFixed(2) + "s");
      spark.style.setProperty("--spark-color", isHeart ? "#ff8fbd" : colors[Math.floor(rand(0, colors.length))]);
      sparkleLayer.appendChild(spark);
    }
  }

  function setupCardTilt() {
    if (!openCardButton) return;
    let frame = null;
    let target = { rx: 0, ry: 0, mx: "50%", my: "38%" };

    const apply = () => {
      frame = null;
      openCardButton.style.setProperty("--rx", target.rx.toFixed(2) + "deg");
      openCardButton.style.setProperty("--ry", target.ry.toFixed(2) + "deg");
      openCardButton.style.setProperty("--mx", target.mx);
      openCardButton.style.setProperty("--my", target.my);
    };

    openCardButton.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch" || openCardButton.classList.contains("is-opening")) return;
      const rect = openCardButton.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      target = {
        rx: (-(py - 0.5) * 5.2).toFixed(2) + "deg",
        ry: ((px - 0.5) * 6.2).toFixed(2) + "deg",
        mx: (px * 100).toFixed(1) + "%",
        my: (py * 100).toFixed(1) + "%",
      };
      if (!frame) frame = requestAnimationFrame(apply);
    });

    openCardButton.addEventListener("pointerleave", () => {
      target = { rx: 0, ry: 0, mx: "50%", my: "38%" };
      if (!frame) frame = requestAnimationFrame(apply);
    });
  }

  /* =======================================================
     3. 树上的星星、爱心与 3D 旋转
     ======================================================= */

  const TREE_COLORS = {
    gold: "#ffd98a",
    champagne: "#fff0cc",
    pink: "#ff9bd2",
    rose: "#ff7b9e",
    mint: "#a9efd2",
    red: "#ff6f7f",
  };
  const TREE_SHAPES = ["sparkle", "star", "heart"];
  const TREE_COLOR_NAMES = Object.keys(TREE_COLORS);

  const tree = {
    ctx: null,
    w: 0,
    h: 0,
    dpr: 1,
    points: [],
    sprites: new Map(),
    angle: -0.68,
    tilt: 0.035,
    inertia: 0,
    dragging: false,
    lastPointerX: 0,
    lastPointerY: 0,
    lastPointerTime: 0,
    active: false,
    startedAt: 0,
    lastFrame: 0,
    raf: 0,
    scale: 240,
    cx: 0,
    cy: 0,
    fov: 3.7,
    guideRadius: 240,
    pointerId: null,
  };

  function hexToRgba(hex, alpha) {
    const value = hex.replace("#", "");
    const bigint = parseInt(value, 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;
    return "rgba(" + r + ", " + g + ", " + b + ", " + alpha + ")";
  }

  function makeTreeSprite(colorName, shape) {
    const key = colorName + ":" + shape;
    if (tree.sprites.has(key)) return tree.sprites.get(key);
    const color = TREE_COLORS[colorName];
    const canvas = document.createElement("canvas");
    canvas.width = 96;
    canvas.height = 96;
    const ctx = canvas.getContext("2d");
    ctx.translate(48, 48);
    const radius = shape === "heart" ? 22 : 24;

    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 40);
    glow.addColorStop(0, hexToRgba(color, 0.62));
    glow.addColorStop(0.45, hexToRgba(color, 0.18));
    glow.addColorStop(1, hexToRgba(color, 0));

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 40, 0, TAU);
    ctx.fill();

    const gradient = ctx.createRadialGradient(-radius * 0.25, -radius * 0.28, 1, 0, 0, radius * 1.15);
    gradient.addColorStop(0, "#ffffff");
    gradient.addColorStop(0.25, "#fffdf5");
    gradient.addColorStop(0.55, color);
    gradient.addColorStop(1, color);

    ctx.shadowColor = color;
    ctx.shadowBlur = shape === "heart" ? 16 : 13;
    ctx.fillStyle = color;
    ctx.beginPath();
    if (shape === "heart") {
      drawHeartPath(ctx, 0, 0, radius);
    } else if (shape === "star") {
      drawStarPath(ctx, 0, 0, radius * 0.92, radius * 0.40);
    } else {
      drawSparklePath(ctx, 0, 0, radius * 1.55, radius * 0.65);
    }
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = gradient;
    ctx.beginPath();
    if (shape === "heart") {
      drawHeartPath(ctx, 0, 0, radius);
    } else if (shape === "star") {
      drawStarPath(ctx, 0, 0, radius * 0.92, radius * 0.40);
    } else {
      drawSparklePath(ctx, 0, 0, radius * 1.55, radius * 0.65);
    }
    ctx.fill();

    if (shape !== "heart") {
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = "#fffef7";
      ctx.beginPath();
      ctx.arc(-1, -1, 2.2, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    tree.sprites.set(key, canvas);
    return canvas;
  }

  function drawSparklePath(ctx, cx, cy, outer, inner) {
    ctx.moveTo(cx, cy - outer);
    ctx.quadraticCurveTo(cx + inner * 0.16, cy - inner, cx + outer, cy);
    ctx.quadraticCurveTo(cx + inner * 0.16, cy + inner, cx, cy + outer);
    ctx.quadraticCurveTo(cx - inner * 0.16, cy + inner, cx - outer, cy);
    ctx.quadraticCurveTo(cx - inner * 0.16, cy - inner, cx, cy - outer);
    ctx.closePath();
  }

  function drawStarPath(ctx, cx, cy, outer, inner) {
    for (let i = 0; i < 10; i++) {
      const radius = i % 2 === 0 ? outer : inner;
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function drawHeartPath(ctx, cx, cy, radius) {
    ctx.moveTo(cx, cy + radius * 0.92);
    ctx.bezierCurveTo(
      cx - radius * 1.18,
      cy + radius * 0.18,
      cx - radius * 1.05,
      cy - radius * 0.82,
      cx - radius * 0.34,
      cy - radius * 0.82
    );
    ctx.bezierCurveTo(
      cx - radius * 0.08,
      cy - radius * 0.82,
      cx,
      cy - radius * 0.54,
      cx,
      cy - radius * 0.38
    );
    ctx.bezierCurveTo(
      cx,
      cy - radius * 0.54,
      cx + radius * 0.08,
      cy - radius * 0.82,
      cx + radius * 0.34,
      cy - radius * 0.82
    );
    ctx.bezierCurveTo(
      cx + radius * 1.05,
      cy - radius * 0.82,
      cx + radius * 1.18,
      cy + radius * 0.18,
      cx,
      cy + radius * 0.92
    );
    ctx.closePath();
  }

  function addTreePoint(x, y, z, level, colorName, shape, size, alpha = 1) {
    tree.points.push({
      x,
      y,
      z,
      level,
      colorName,
      shape,
      size,
      alpha,
      phase: rand(0, TAU),
      speed: rand(0.65, 2.25),
      flare: Math.random() < 0.12,
    });
  }

  function buildTreePoints() {
    tree.points = [];
    const layerCount = 26;
    for (let layer = 0; layer <= layerCount; layer++) {
      const level = layer / layerCount;
      const y = -1.16 + level * 2.32;
      const radius = 0.94 * Math.pow(1 - level, 0.88) + 0.008;
      const count = Math.max(7, Math.round(8 + 32 * Math.pow(1 - level, 0.9)));
      const spiral = level * 8.7;

      for (let i = 0; i < count; i++) {
        const angle = spiral + (i / count) * TAU + rand(-0.20, 0.20);
        const radial = radius * rand(0.62, 1);
        const x = Math.cos(angle) * radial;
        const z = Math.sin(angle) * radial;
        const yJitter = rand(-0.018, 0.018);
        const roll = Math.random();
        let colorName;
        let shape;
        let size;

        if (roll < 0.16) {
          colorName = "pink";
          shape = Math.random() < 0.58 ? "heart" : "sparkle";
          size = rand(0.026, 0.043);
        } else if (roll < 0.29) {
          colorName = "rose";
          shape = "heart";
          size = rand(0.023, 0.039);
        } else if (roll < 0.49) {
          colorName = "champagne";
          shape = Math.random() < 0.2 ? "star" : "sparkle";
          size = rand(0.026, 0.044);
        } else if (roll < 0.68) {
          colorName = "gold";
          shape = Math.random() < 0.28 ? "star" : "sparkle";
          size = rand(0.025, 0.048);
        } else if (roll < 0.82) {
          colorName = "mint";
          shape = Math.random() < 0.35 ? "star" : "sparkle";
          size = rand(0.022, 0.038);
        } else {
          colorName = "red";
          shape = Math.random() < 0.55 ? "heart" : "star";
          size = rand(0.022, 0.038);
        }

        addTreePoint(x, y + yJitter, z, level, colorName, shape, size, rand(0.55, 1));
      }
    }

    // 三串盘旋而上的星光灯带
    for (let strand = 0; strand < 3; strand++) {
      const count = 35;
      for (let i = 0; i < count; i++) {
        const level = (i / (count - 1)) * 0.93;
        const y = -1.08 + level * 2.15;
        const radius = 0.965 * Math.pow(1 - level, 0.87);
        const angle = level * TAU * 2.65 + (strand * TAU) / 3;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const colorName = strand === 1 && i % 5 === 0 ? "pink" : i % 3 === 0 ? "champagne" : "gold";
        const shape = i % 9 === 0 ? "star" : "sparkle";
        addTreePoint(x, y, z, level, colorName, shape, rand(0.036, 0.055), rand(0.75, 1));
      }
    }

    // 稍大一点的爱心挂饰，让整棵树更容易被看见
    for (let i = 0; i < 20; i++) {
      const level = rand(0.08, 0.82);
      const y = -1.16 + level * 2.32 + rand(-0.03, 0.03);
      const radius = 0.97 * Math.pow(1 - level, 0.88) + 0.01;
      const angle = rand(0, TAU);
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const colorName = Math.random() < 0.7 ? "pink" : "rose";
      addTreePoint(x, y, z, level, colorName, "heart", rand(0.055, 0.082), 1);
    }

    // 树顶附近的几颗大星星
    for (let i = 0; i < 6; i++) {
      const level = rand(0.76, 0.94);
      const y = -1.16 + level * 2.32;
      const radius = 0.94 * Math.pow(1 - level, 0.88);
      const angle = rand(0, TAU);
      addTreePoint(
        Math.cos(angle) * radius,
        y,
        Math.sin(angle) * radius,
        level,
        i % 2 === 0 ? "gold" : "champagne",
        "star",
        rand(0.06, 0.085),
        1
      );
    }
  }

  function setupTree() {
    tree.ctx = treeCanvas.getContext("2d");
    buildTreePoints();
    for (const colorName of TREE_COLOR_NAMES) {
      for (const shape of TREE_SHAPES) {
        makeTreeSprite(colorName, shape);
      }
    }
    resizeTreeCanvas();
  }

  function resizeTreeCanvas() {
    if (!tree.ctx) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    tree.w = w;
    tree.h = h;
    tree.dpr = dpr;
    treeCanvas.width = Math.round(w * dpr);
    treeCanvas.height = Math.round(h * dpr);
    tree.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    tree.ctx.imageSmoothingEnabled = true;
    tree.ctx.imageSmoothingQuality = "low";

    const heightFactor = h <= 820 ? 0.26 : 0.28;
    const centerFactor = h <= 820 ? 0.565 : 0.555;
    tree.scale = Math.min(h * heightFactor, w * (w < 760 ? 0.42 : 0.38));
    tree.cx = w * 0.5;
    tree.cy = h * centerFactor;
    tree.guideRadius = tree.scale * 1.04;
    positionMemoryStars();
  }

  function positionMemoryStars() {
    const top = document.getElementById("memoryStarTop");
    const left = document.querySelector(".memory-star--left");
    const right = document.querySelector(".memory-star--right");
    const game = document.getElementById("memoryStarGame");
    const film = document.getElementById("memoryStarFilm");
    if (!top || !left || !right) return;

    const topX = tree.cx;
    const topY = tree.cy - tree.scale * 1.27;
    const sideOffset = tree.scale * (isMobile() ? 0.76 : 0.79);
    const sideY = tree.cy - tree.scale * 0.34;

    top.style.left = topX.toFixed(1) + "px";
    top.style.top = topY.toFixed(1) + "px";
    left.style.left = (tree.cx - sideOffset).toFixed(1) + "px";
    left.style.top = sideY.toFixed(1) + "px";
    right.style.left = (tree.cx + sideOffset).toFixed(1) + "px";
    right.style.top = (sideY - tree.scale * 0.05).toFixed(1) + "px";
    if (game) {
      game.style.left = tree.cx.toFixed(1) + "px";
      game.style.top = (tree.cy + tree.scale * (isMobile() ? 0.63 : 0.72)).toFixed(1) + "px";
    }
    if (film) {
      film.style.left = (tree.cx - tree.scale * (isMobile() ? 0.48 : 0.58)).toFixed(1) + "px";
      film.style.top = (tree.cy + tree.scale * (isMobile() ? 0.50 : 0.46)).toFixed(1) + "px";
    }
  }

  function easeOutCubic(value) {
    return 1 - Math.pow(1 - value, 3);
  }

  function drawBaseGlow(ctx, now) {
    const x = tree.cx;
    const y = tree.cy + tree.scale * 1.20;
    const radius = tree.scale * 1.02;
    const breathe = 0.9 + 0.1 * Math.sin(now * 0.0014);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 0.18);
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
    gradient.addColorStop(0, "rgba(255, 164, 213, " + 0.14 * breathe + ")");
    gradient.addColorStop(0.32, "rgba(255, 130, 192, " + 0.06 * breathe + ")");
    gradient.addColorStop(0.68, "rgba(255, 220, 165, 0.025)");
    gradient.addColorStop(1, "rgba(255, 130, 192, 0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawTopper(ctx, now) {
    const x = tree.cx;
    const y = tree.cy - tree.scale * 1.27;
    const t = now * 0.001;
    const breathe = 0.82 + 0.18 * Math.sin(t * 2.0);
    const radius = tree.scale * 0.38;
    const halo = ctx.createRadialGradient(x, y, 0, x, y, radius);
    halo.addColorStop(0, "rgba(255, 250, 231, " + 0.36 * breathe + ")");
    halo.addColorStop(0.18, "rgba(255, 220, 150, " + 0.20 * breathe + ")");
    halo.addColorStop(0.52, "rgba(255, 143, 205, 0.075)");
    halo.addColorStop(1, "rgba(255, 143, 205, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fill();

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t * 0.06);
    ctx.globalAlpha = 0.66;
    ctx.strokeStyle = "rgba(255, 242, 211, 0.62)";
    ctx.lineWidth = 0.8;
    ctx.lineCap = "round";
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * TAU + Math.sin(t * 0.2) * 0.08;
      const inner = tree.scale * 0.08;
      const outer = tree.scale * (i % 2 === 0 ? 0.34 : 0.22) * breathe;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
      ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function drawTree(now) {
    if (!tree.active) {
      tree.raf = 0;
      return;
    }
    const ctx = tree.ctx;
    const w = tree.w;
    const h = tree.h;
    const dt = Math.min(50, now - (tree.lastFrame || now));
    tree.lastFrame = now;
    const t = now * 0.001;
    const age = (now - tree.startedAt) / 1000;

    if (!tree.dragging) {
      tree.angle += tree.inertia * dt;
      tree.inertia *= Math.pow(0.90, dt / 16);
      tree.angle += (reduceMotion ? 0.000006 : 0.000055) * dt;
      if (Math.abs(tree.inertia) < 0.0000001) tree.inertia = 0;
    }
    if (tree.angle > 1000 || tree.angle < -1000) tree.angle %= TAU;

    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    drawBaseGlow(ctx, now);

    const cosA = Math.cos(tree.angle);
    const sinA = Math.sin(tree.angle);
    const cosT = Math.cos(tree.tilt);
    const sinT = Math.sin(tree.tilt);
    const scale = tree.scale;
    const sizeBoost = isMobile() ? 1.22 : 1;

    for (const point of tree.points) {
      const x1 = point.x * cosA + point.z * sinA;
      const z1 = -point.x * sinA + point.z * cosA;
      const y2 = point.y * cosT - z1 * sinT;
      const z2 = point.y * sinT + z1 * cosT;
      const perspective = tree.fov / (tree.fov + z2);
      const screenX = tree.cx + x1 * scale * perspective;
      const screenY = tree.cy - y2 * scale * perspective;

      const reveal = clamp((age - point.level * 0.52) / 0.62, 0, 1);
      if (reveal <= 0) continue;
      const revealEase = easeOutCubic(reveal);

      const twinkleRaw = 0.5 + 0.5 * Math.sin(t * point.speed + point.phase);
      const twinkle = Math.pow(twinkleRaw, 1.45);
      const depth = 0.58 + 0.42 * clamp((z2 + 1) / 2, 0, 1);
      const alpha = point.alpha * depth * (0.34 + 0.66 * twinkle) * revealEase;
      let pixelSize = point.size * scale * perspective * sizeBoost;
      pixelSize = Math.max(2.1, pixelSize * (0.90 + 0.20 * twinkle));

      if (point.flare && twinkle > 0.90) {
        const flareSize = pixelSize * 2.15;
        ctx.globalAlpha = alpha * 0.16;
        ctx.drawImage(
          tree.sprites.get(point.colorName + ":" + point.shape),
          screenX - flareSize / 2,
          screenY - flareSize / 2,
          flareSize,
          flareSize
        );
      }

      ctx.globalAlpha = alpha;
      ctx.drawImage(
        tree.sprites.get(point.colorName + ":" + point.shape),
        screenX - pixelSize / 2,
        screenY - pixelSize / 2,
        pixelSize,
        pixelSize
      );
    }

    drawTopper(ctx, now);

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    tree.raf = requestAnimationFrame(drawTree);
  }

  function startTree(immediate = false) {
    if (!tree.ctx) return;
    resizeTreeCanvas();
    tree.active = true;
    tree.startedAt = performance.now() - (immediate ? 2400 : 0);
    tree.lastFrame = performance.now();
    if (immediate) {
      tree.angle = -0.42;
    } else {
      tree.angle = -0.92;
    }
    tree.inertia = 0;
    if (!tree.raf) tree.raf = requestAnimationFrame(drawTree);
  }

  function stopTree() {
    tree.active = false;
    if (tree.raf) {
      cancelAnimationFrame(tree.raf);
      tree.raf = 0;
    }
    if (tree.ctx) {
      tree.ctx.clearRect(0, 0, tree.w, tree.h);
    }
  }

  function setupTreeDrag() {
    if (!treeStage) return;

    const onPointerDown = (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if (!tree.active) return;
      tree.dragging = true;
      tree.inertia = 0;
      tree.pointerId = event.pointerId;
      tree.lastPointerX = event.clientX;
      tree.lastPointerY = event.clientY;
      tree.lastPointerTime = performance.now();
      treeStage.classList.add("is-dragging");
      try {
        treeStage.setPointerCapture(event.pointerId);
      } catch (error) {
        /* 某些浏览器不支持，不影响旋转 */
      }
      event.preventDefault();
    };

    const onPointerMove = (event) => {
      if (!tree.dragging || event.pointerId !== tree.pointerId) return;
      const now = performance.now();
      const elapsed = Math.max(8, now - tree.lastPointerTime);
      const dx = event.clientX - tree.lastPointerX;
      const dy = event.clientY - tree.lastPointerY;
      const deltaAngle = dx * 0.0062;

      tree.angle += deltaAngle;
      tree.tilt = clamp(tree.tilt + dy * 0.0022, -0.18, 0.20);
      tree.inertia = clamp((deltaAngle / elapsed) * 0.82, -0.0045, 0.0045);
      tree.lastPointerX = event.clientX;
      tree.lastPointerY = event.clientY;
      tree.lastPointerTime = now;
    };

    const onPointerUp = (event) => {
      if (event.pointerId !== tree.pointerId) return;
      tree.dragging = false;
      tree.pointerId = null;
      treeStage.classList.remove("is-dragging");
      if (Math.abs(tree.inertia) < 0.00012) tree.inertia = 0;
    };

    treeStage.addEventListener("pointerdown", onPointerDown);
    treeStage.addEventListener("pointermove", onPointerMove);
    treeStage.addEventListener("pointerup", onPointerUp);
    treeStage.addEventListener("pointercancel", onPointerUp);
    treeStage.addEventListener("lostpointercapture", () => {
      tree.dragging = false;
      tree.pointerId = null;
      treeStage.classList.remove("is-dragging");
    });
  }

  /* =======================================================
     4. 粉色星光引导线
     ======================================================= */

  const guide = {
    pathLength: 0,
    comets: [],
    active: false,
    drawnAt: 0,
    timers: [],
    endPoint: { x: 0, y: 0 },
  };

  function clearGuideTimers() {
    for (const timer of guide.timers) clearTimeout(timer);
    guide.timers = [];
  }

  function computeGuidePath() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const capRect = guideCaption.getBoundingClientRect();
    let startX = capRect.right + (width < 760 ? 6 : 12);
    let startY = capRect.top + capRect.height * 0.58;

    let endX;
    let endY;
    let control1X;
    let control1Y;
    let control2X;
    let control2Y;

    const endpointHeight = width < 760 ? 0.62 : 0.56;
    const endpointLevel = clamp((endpointHeight + 1.16) / 2.32, 0, 1);
    const canopyHalfWidth = 0.94 * Math.pow(1 - endpointLevel, 0.88) * tree.scale;
    endX = tree.cx - canopyHalfWidth * 0.92;
    endY = tree.cy - endpointHeight * tree.scale;

    if (width < 760) {
      control1X = startX + width * 0.30;
      control1Y = startY + height * 0.035;
      control2X = endX - width * 0.30;
      control2Y = endY + height * 0.075;
    } else {
      control1X = startX + (endX - startX) * 0.35 + width * 0.10;
      control1Y = startY + height * 0.025;
      control2X = endX - (endX - startX) * 0.30 - width * 0.13;
      control2Y = Math.min(height - 120, endY + height * 0.22);
    }

    startX = clamp(startX, 24, width - 24);
    startY = clamp(startY, 20, height - 20);
    endX = clamp(endX, 50, width - 50);
    endY = clamp(endY, 90, height - 130);
    control1X = clamp(control1X, 8, width - 8);
    control2X = clamp(control2X, 8, width - 8);
    control2Y = clamp(control2Y, 20, height - 100);

    const d = "M " + startX.toFixed(1) + " " + startY.toFixed(1) +
      " C " + control1X.toFixed(1) + " " + control1Y.toFixed(1) +
      " " + control2X.toFixed(1) + " " + control2Y.toFixed(1) +
      " " + endX.toFixed(1) + " " + endY.toFixed(1);

    return { d, startX, startY, endX, endY };
  }

  function layoutGuide(rebuildParticles = false) {
    if (!guideSvg) return;
    guideSvg.setAttribute("viewBox", "0 0 " + window.innerWidth + " " + window.innerHeight);
    const geometry = computeGuidePath();
    for (const path of [guidePath, guidePathGlow, guideMaskPath]) {
      path.setAttribute("d", geometry.d);
    }
    guide.endPoint = { x: geometry.endX, y: geometry.endY };
    guideEnd.style.left = geometry.endX.toFixed(1) + "px";
    guideEnd.style.top = geometry.endY.toFixed(1) + "px";
    guide.pathLength = guidePath.getTotalLength();
    if (rebuildParticles) createGuideParticles();
  }

  function createGuideParticles() {
    if (!guideParticles) return;
    guideParticles.innerHTML = "";
    guide.comets = [];
    guide.pathLength = guidePath.getTotalLength();
    if (!guide.pathLength) return;

    const count = Math.round(clamp(guide.pathLength / 27, 10, 30));
    const glyphs = ["✦", "✧", "✦", "★", "✧"];
    const colors = ["#ff9fd3", "#ffb8df", "#ffd2e9", "#ffe8c5"];

    for (let i = 0; i < count; i++) {
      const ratio = (i + 0.5) / count;
      const point = guidePath.getPointAtLength(ratio * guide.pathLength);
      const star = document.createElement("span");
      star.className = "guide-star";
      star.textContent = glyphs[Math.floor(rand(0, glyphs.length))];
      star.style.left = point.x.toFixed(1) + "px";
      star.style.top = point.y.toFixed(1) + "px";
      star.style.setProperty("--size", rand(7, 15.5).toFixed(1) + "px");
      star.style.setProperty("--star-color", colors[Math.floor(rand(0, colors.length))]);
      star.style.setProperty("--appear-delay", (0.9 + ratio * 1.9).toFixed(2) + "s");
      star.style.setProperty("--twinkle", rand(2.1, 4.2).toFixed(2) + "s");
      star.style.setProperty("--twinkle-delay", (-rand(0, 4)).toFixed(2) + "s");
      guideParticles.appendChild(star);
    }

    for (let i = 0; i < 3; i++) {
      const comet = document.createElement("span");
      comet.className = "guide-comet";
      comet.textContent = i === 1 ? "✧" : "✦";
      comet.style.setProperty("--size", (17 + i * 3).toFixed(1) + "px");
      comet.dataset.offset = (0.10 + i * 0.31).toFixed(2);
      comet.dataset.speed = (0.000105 + i * 0.000014).toFixed(6);
      guideParticles.appendChild(comet);
      guide.comets.push(comet);
    }
  }

  function updateGuideComets(now) {
    if (!guide.active || !guide.pathLength || !guide.comets.length) return;
    const elapsed = (now - guide.drawnAt) / 1000;
    if (elapsed < 1.25) return;

    for (const comet of guide.comets) {
      const offset = Number(comet.dataset.offset) || 0;
      const speed = Number(comet.dataset.speed) || 0.00011;
      const progress = (now * speed + offset) % 1;
      const point = guidePath.getPointAtLength(progress * guide.pathLength);
      comet.style.left = point.x.toFixed(1) + "px";
      comet.style.top = point.y.toFixed(1) + "px";
      const fade = Math.sin(Math.PI * progress);
      comet.style.opacity = (0.2 + fade * 0.8).toFixed(2);
    }
  }

  function revealGuide() {
    if (!isOpen) return;
    clearGuideTimers();
    layoutGuide(false);
    createGuideParticles();
    guideLayer.classList.remove("is-drawn");
    guide.active = false;
    guide.drawnAt = 0;

    guideMaskPath.style.transition = "none";
    guideMaskPath.style.strokeDashoffset = "1";
    // 强制一次布局，让重置生效
    guideMaskPath.getBoundingClientRect();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!isOpen) return;
        guideMaskPath.style.transition = "stroke-dashoffset 2.15s cubic-bezier(0.33, 0.65, 0.24, 1)";
        guideMaskPath.style.strokeDashoffset = "0";
        guide.active = true;
        guide.drawnAt = performance.now();
        guide.timers.push(
          setTimeout(() => {
            if (!isOpen) return;
            guideLayer.classList.add("is-drawn");
          }, 1880)
        );
      });
    });
  }

  function scheduleGuide(delay = 1250) {
    clearTimeout(guide.timers[0]);
    guide.timers[0] = setTimeout(() => {
      if (isOpen) revealGuide();
    }, delay);
  }

  /* =======================================================
     5. 文字周围的小爱心
     ======================================================= */

  function decorateLoveMessage() {
    const layer = $("#loveHearts");
    if (!layer) return;
    layer.innerHTML = "";
    const colors = ["#ff9bd2", "#ffd88a", "#ffc7e7", "#ff7b9e", "#ffe3b4"];

    for (let i = 0; i < 26; i++) {
      const side = Math.floor(rand(0, 4));
      let left;
      let top;
      if (side === 0) {
        left = rand(4, 96);
        top = rand(0, 14);
      } else if (side === 1) {
        left = rand(87, 100);
        top = rand(8, 92);
      } else if (side === 2) {
        left = rand(4, 96);
        top = rand(86, 100);
      } else {
        left = rand(0, 13);
        top = rand(8, 92);
      }

      const heart = document.createElement("span");
      heart.className = "love-heart";
      heart.textContent = Math.random() < 0.78 ? "♥" : "✦";
      heart.style.setProperty("--left", left.toFixed(2) + "%");
      heart.style.setProperty("--top", top.toFixed(2) + "%");
      heart.style.setProperty("--size", rand(4.5, 11).toFixed(1) + "px");
      heart.style.setProperty("--heart-color", colors[Math.floor(rand(0, colors.length))]);
      heart.style.setProperty("--dur", rand(2.4, 5.8).toFixed(2) + "s");
      heart.style.setProperty("--delay", (-rand(0, 5)).toFixed(2) + "s");
      layer.appendChild(heart);
    }
  }

  /* =======================================================
     6. 场景切换
     ======================================================= */

  function flashTransition() {
    if (!transitionFlash) return;
    transitionFlash.classList.remove("is-flashing");
    void transitionFlash.offsetWidth;
    transitionFlash.classList.add("is-flashing");
    window.setTimeout(() => transitionFlash.classList.remove("is-flashing"), 1400);
  }

  function openCard(immediate = false) {
    if (isOpen) return;
    isOpen = true;

    const rect = openCardButton.getBoundingClientRect();
    openCardButton.style.animation = "none";
    burst(rect.left + rect.width / 2, rect.top + rect.height / 2, immediate ? 30 : 62);
    if (!immediate) flashTransition();

    window.clearTimeout(stopTreeTimer);
    window.clearTimeout(focusTimer);
    stopTreeTimer = null;
    focusTimer = null;

    intro.classList.add("is-leaving");
    openCardButton.classList.add("is-opening");
    intro.setAttribute("aria-hidden", "true");
    treeScene.classList.add("is-active");
    treeScene.setAttribute("aria-hidden", "false");

    startTree(immediate);

    window.clearTimeout(openTimer);
    openTimer = window.setTimeout(() => {
      intro.classList.add("is-hidden");
      intro.classList.remove("is-leaving");
      openCardButton.classList.remove("is-opening");
    }, immediate ? 30 : 1180);

    scheduleGuide(immediate ? 250 : 1280);
  }

  function backToCard() {
    if (!isOpen) return;
    isOpen = false;
    clearGuideTimers();
    window.clearTimeout(openTimer);
    guide.active = false;
    guideLayer.classList.remove("is-drawn");
    guideParticles.innerHTML = "";
    guide.comets = [];

    treeScene.classList.remove("is-active");
    treeScene.setAttribute("aria-hidden", "true");
    intro.setAttribute("aria-hidden", "false");
    intro.classList.remove("is-hidden", "is-leaving");
    openCardButton.classList.remove("is-opening");
    openCardButton.style.setProperty("--rx", "0deg");
    openCardButton.style.setProperty("--ry", "0deg");

    window.clearTimeout(stopTreeTimer);
    window.clearTimeout(focusTimer);
    stopTreeTimer = window.setTimeout(stopTree, 950);
    focusTimer = window.setTimeout(() => openCardButton.focus({ preventScroll: true }), 550);
  }

  /* =======================================================
     7. 事件与初始化
     ======================================================= */

  function setupEvents() {
    openCardButton.addEventListener("click", () => openCard(false));
    backToCardButton.addEventListener("click", backToCard);
    replayGuideButton.addEventListener("click", () => {
      if (!isOpen) return;
      revealGuide();
    });

    window.addEventListener("resize", () => {
      clearTimeout(window.__xmasResizeTimer);
      window.__xmasResizeTimer = setTimeout(() => {
        resizeSky();
        resizeTreeCanvas();
        if (isOpen) {
          layoutGuide(guide.active);
          if (guide.active) {
            guideMaskPath.style.transition = "none";
            guideMaskPath.style.strokeDashoffset = "0";
          }
        }
      }, 140);
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        tree.lastFrame = performance.now();
      }
    });

    window.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        isOpen &&
        !event.defaultPrevented &&
        !document.body.classList.contains("album-open") &&
        !document.body.classList.contains("game-open") &&
        !document.body.classList.contains("film-open") &&
        !document.body.classList.contains("story-open")
      ) {
        backToCard();
      }
    });
  }

  function init() {
    decorateCard();
    decorateLoveMessage();
    setupCardTilt();
    setupTree();
    setupTreeDrag();
    setupEvents();
    setupSky();

    if (window.location.hash === "#tree") {
      window.setTimeout(() => openCard(true), 120);
    }
  }

  // 供相册场景调用的小接口
  window.XmasTree = {
    start: startTree,
    stop: stopTree,
    getAngle: () => tree.angle,
    setAngle: (value) => {
      if (Number.isFinite(value)) tree.angle = value;
    },
    refreshStarPositions: positionMemoryStars,
  };

  init();
})();