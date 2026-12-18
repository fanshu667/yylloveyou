/* =========================================================
   小星的圣诞寻礼 · 探索与礼物
   依赖 script.js 暴露的 window.XmasTree
   ========================================================= */

(() => {
  "use strict";

  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const gameScene = $("#gameScene");
  if (!gameScene) return;

  const treeScene = $("#treeScene");
  const gameShell = $("#gameShell");
  const gameLocations = $$(".game-location");
  const gameCharacter = $("#gameCharacter");
  const gameCharacterImg = $("#gameCharacterImg");
  const gameIntro = $("#gameIntro");
  const gameIntroFx = $("#gameIntroFx");
  const gameStart = $("#gameStart");
  const gameIntroBack = $("#gameIntroBack");
  const gameBgm = $("#gameBgm");
  const gameClose = $("#gameClose");
  const gameFoundCount = $("#gameFoundCount");
  const gamePrompt = $("#gamePrompt");
  const gameHint = $("#gameHint");
  const gameToast = $("#gameToast");
  const gameGiftModal = $("#gameGiftModal");
  const giftModalClose = $("#giftModalClose");
  const giftModalImage = $("#giftModalImage");
  const giftModalEyebrow = $("#giftModalEyebrow");
  const giftModalWhere = $("#giftModalWhere");
  const giftModalTitle = $("#giftModalTitle");
  const giftModalCopy = $("#giftModalCopy");
  const giftModalButton = $("#giftModalButton");
  const gameComplete = $("#gameComplete");
  const gameCompleteGrid = $("#gameCompleteGrid");
  const gameCompleteStay = $("#gameCompleteStay");
  const gameCompleteReturn = $("#gameCompleteReturn");
  const gameLock = $("#gameLock");
  const gameLockCard = $(".game-lock__card");
  const lockSceneName = $("#lockSceneName");
  const lockTitle = $("#lockTitle");
  const lockCopy = $("#lockCopy");
  const lockClue = $("#lockClue");
  const lockSlots = $("#lockSlots");
  const lockFeedback = $("#lockFeedback");
  const lockClose = $("#lockClose");
  const lockClear = $("#lockClear");
  const lockSubmit = $("#lockSubmit");
  const gameNotebook = $("#gameNotebook");
  const gameNotebookBtn = $("#gameNotebookBtn");
  const notebookList = $("#notebookList");
  const notebookClose = $("#notebookClose");
  const notebookDone = $("#notebookDone");
  const gameTransition = $("#gameTransition");
  const gameTransitionLabel = $("#gameTransitionLabel");
  const gameGuide = $("#gameGuide");
  const gameGuideSvg = $("#gameGuideSvg");
  const gameGuidePath = $("#gameGuidePath");
  const gameGuideGlow = $("#gameGuideGlow");
  const gameGuideStars = $("#gameGuideStars");
  const gameGuideCaption = $("#gameGuideCaption");
  const gameGuideEnd = $("#gameGuideEnd");
  const transitionFlash = $("#transitionFlash");

  const TOTAL_GIFTS = 4;
  const LOCATION_ORDER = ["bedroom", "living", "balcony", "beach"];

  const SCENE_INFO = {
    bedroom: {
      name: "卧室",
      stamp: "01 / 卧室 · 圣诞夜",
      bounds: { minX: 20, maxX: 88, minY: 65.5, maxY: 91.5 },
      start: { x: 52, y: 88 },
      walls: [
        { x1: 24, y1: 20, x2: 64, y2: 67 },
        { x1: 62, y1: 20, x2: 90, y2: 62 },
        { x1: 0, y1: 20, x2: 24, y2: 70 }
      ],
      hint: "床边的玩偶、梳妆台的拍立得，都藏着想和你说的话。"
    },
    living: {
      name: "客厅",
      stamp: "02 / 客厅 · 壁炉旁",
      bounds: { minX: 18, maxX: 89, minY: 66, maxY: 93 },
      start: { x: 25, y: 88 },
      walls: [
        { x1: 44, y1: 38, x2: 86, y2: 68 },
        { x1: 14, y1: 60, x2: 32, y2: 82 }
      ],
      hint: "沙发上的暖光里，藏着一本我们吃过的美食相册。"
    },
    balcony: {
      name: "阳台",
      stamp: "03 / 阳台 · 城市夜景",
      bounds: { minX: 12, maxX: 90, minY: 68, maxY: 94 },
      start: { x: 28, y: 90 },
      walls: [
        { x1: 18, y1: 52, x2: 36, y2: 77 },
        { x1: 42, y1: 56, x2: 58, y2: 77 },
        { x1: 62, y1: 38, x2: 88, y2: 77 },
        { x1: 8, y1: 45, x2: 23, y2: 70 }
      ],
      hint: "走到阳台中央，夜色里好像有一只琳喵喵。"
    },
    beach: {
      name: "海边",
      stamp: "04 / 落日海边",
      bounds: { minX: 8, maxX: 92, minY: 68, maxY: 88 },
      start: { x: 18, y: 84 },
      hint: "海边的礼物藏在一枚发光的贝壳旁。"
    }
  };

  const GAME_GIFTS = {
    lipstick: {
      id: "lipstick",
      scene: "bedroom",
      name: "口红",
      order: 1,
      x: 68.5,
      y: 64.5,
      size: 38,
      image: "game/gift-lipstick.jpg",
      where: "在卧室的梳妆台前找到",
      copy: "第一次见你涂口红的时候，我就觉得这个颜色很适合你。想看你每天都漂漂亮亮的，也想把喜欢你的话说得再久一点。"
    },
    cream: {
      id: "cream",
      scene: "bedroom",
      name: "面霜",
      order: 2,
      x: 23,
      y: 65,
      size: 37,
      image: "game/gift-cream.jpg",
      where: "在卧室圣诞树旁的礼物堆里找到",
      copy: "冬天很干，记得好好照顾自己。你负责每天开心漂亮，我负责提醒你涂面霜、早点睡。"
    },
    lotion: {
      id: "lotion",
      scene: "living",
      name: "美白乳液",
      order: 3,
      x: 81,
      y: 74,
      size: 39,
      image: "game/gift-lotion.jpg",
      where: "在客厅的沙发旁找到",
      copy: "天冷了也要好好照顾自己。水感轻盈，不黏腻，希望每次用的时候，都能想起我。"
    },
    earrings: {
      id: "earrings",
      scene: "beach",
      name: "花朵耳钉",
      order: 4,
      x: 57,
      y: 83,
      size: 37,
      image: "game/gift-earrings-flower.jpg",
      where: "在落日海边的贝壳旁找到",
      copy: "这朵小花耳钉，像你笑起来的样子。戴上它，让喜欢的光一直绕在你耳边。"
    }
  };

  const ALL_GIFTS = Object.values(GAME_GIFTS);

  const PUZZLES = {
    bedroom: {
      name: "卧室",
      title: "卧室星锁",
      code: "100",
      copy: "一百天时，我们在卧室里看的第一场电影。三枚碎片，藏在那一夜的星光里。",
      good: "密码对了。一百天的回忆，先替你收好。",
      chest: { x: 57, y: 82 },
      clues: [
        { x: 18, y: 58, digit: "1", hint: "圣诞树旁：第 1 位是 1。" },
        { x: 44, y: 42, digit: "0", hint: "床头的星光里：第 2 位是 0。" },
        { x: 68, y: 45, digit: "0", hint: "书架边：第 3 位是 0。" }
      ]
    },
    living: {
      name: "客厅",
      title: "客厅星锁",
      code: "400",
      copy: "第四百天，客厅的窗外刚好亮起整座城市。找到三枚碎片，打开月光下的宝箱。",
      good: "密码对了。四百天的夜景，也替你收好。",
      chest: { x: 60, y: 84 },
      clues: [
        { x: 26, y: 57, digit: "4", hint: "单人沙发旁：第 1 位是 4。" },
        { x: 50, y: 43, digit: "0", hint: "壁炉上方：第 2 位是 0。" },
        { x: 78, y: 47, digit: "0", hint: "窗边沙发：第 3 位是 0。" }
      ]
    },
    beach: {
      name: "海边",
      title: "海边时间锁",
      code: "725",
      chestLabel: "时间宝箱",
      timeHint: "07:25",
      copy: "最后一关不用找碎片。输入我们在一起的时间。",
      good: "密码对了。七点二十五分，海风刚好。",
      chest: { x: 50, y: 82 },
      clues: []
    }
  };

  const EXITS = {
    bedroom: [
      { to: "living", label: "去客厅", x: 92, y: 73, stand: { x: 88, y: 78 } }
    ],
    living: [
      { to: "bedroom", label: "回卧室", x: 8, y: 73, stand: { x: 21, y: 88 } },
      { to: "balcony", label: "去阳台", x: 92, y: 73, stand: { x: 86, y: 78 } }
    ],
    balcony: [
      { to: "living", label: "回客厅", x: 8, y: 73, stand: { x: 16, y: 92 } },
      { to: "beach", label: "去海边", x: 92, y: 73, stand: { x: 86, y: 78 } }
    ],
    beach: [
      { to: "balcony", label: "回阳台", x: 8, y: 73, stand: { x: 12, y: 84 } }
    ]
  };

  const ARRIVALS = {
    bedroom: {
      living: { x: 82, y: 88 }
    },
    living: {
      bedroom: { x: 18, y: 88 },
      balcony: { x: 82, y: 88 }
    },
    balcony: {
      living: { x: 18, y: 90 },
      beach: { x: 18, y: 90 }
    },
    beach: {
      balcony: { x: 18, y: 84 }
    }
  };

  const STORY_SPOTS = {
    bedroom: [
      { type: "chat", x: 36, y: 50, stand: { x: 36, y: 70 }, label: "聊聊天", icon: "💬" },
      { type: "plush", x: 62, y: 44, stand: { x: 50, y: 70 }, label: "床上的玩偶", icon: "🧸" },
      { type: "polaroid", x: 79, y: 44, stand: { x: 79, y: 68 }, label: "拍立得", icon: "▣" }
    ],
    living: [
      { type: "food", x: 68, y: 53, stand: { x: 68, y: 72 }, label: "美食相册", icon: "✦" }
    ],
    balcony: [
      { type: "egg", x: 50, y: 82, stand: { x: 50, y: 82 }, label: "琳喵喵", icon: "✦", auto: true },
      { type: "fireworks", x: 75, y: 54, stand: { x: 80, y: 89 }, label: "烟花照片", icon: "✦" }
    ]
  };

  const STORY_ICONS = {
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5h10.5A2.5 2.5 0 0 1 17 8v4a2.5 2.5 0 0 1-2.5 2.5H9l-4 3v-3H4A2.5 2.5 0 0 1 1.5 12V8A2.5 2.5 0 0 1 4 5.5Z"/><path d="M16 10h3.5a2.5 2.5 0 0 1 2.5 2.5v3a2.5 2.5 0 0 1-2.5 2.5H18v2.5l-3.5-2.5H12"/></svg>',
    plush: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="5.8"/><circle cx="7" cy="7.3" r="2.2"/><circle cx="17" cy="7.3" r="2.2"/><path d="M10 12.2h.01M14 12.2h.01M9.8 15.1c1.4 1.2 2.8 1.2 4.4 0M8.5 18c1.6 1.1 5.4 1.1 7 0"/></svg>',
    polaroid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="10" r="3.2"/><path d="M7 16.2h10"/></svg>',
    food: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3v7M5 3v4a2 2 0 0 0 4 0V3M7 10v11"/><path d="M16 3c2 2 2 5 0 7v11"/><path d="M16 3c3 2 3 7 0 9"/></svg>',
    fireworks: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M12 12V2M12 12v10M12 12H2M12 12h10M12 12 5 5M12 12l7 7M12 12l-7 7M12 12l7-7"/><circle cx="12" cy="12" r="2.1"/><circle cx="12" cy="3.2" r=".7"/><circle cx="20.8" cy="12" r=".7"/><circle cx="12" cy="20.8" r=".7"/><circle cx="3.2" cy="12" r=".7"/></svg>',
    egg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9 3 5l5 2M19 9l2-4-5 2"/><circle cx="12" cy="13" r="6"/><path d="M9.4 12h.01M14.6 12h.01M9.5 16c1.6 1.2 3.4 1.2 5 0M4 14H2M20 14h2"/></svg>'
  };

  const sprites = {
    front: "game/xiaoxing-front.png",
    side: "game/walk-1.png",
    back: "game/xiaoxing-back.png",
    walk: ["game/walk-1.png", "game/walk-2.png", "game/walk-3.png", "game/walk-4.png", "game/walk-5.png"]
  };

  let isGameOpen = false;
  let isStarted = false;
  let isPaused = false;
  let isTransitioning = false;
  let currentScene = "bedroom";
  let charX = 52;
  let charY = 82;
  let facing = "front";
  let flipped = false;
  let moveTarget = null;
  let nearest = null;
  let rafId = 0;
  let lastTime = 0;
  let savedTreeAngle = null;
  let entryButton = null;
  let balconyEggSeen = false;
  let walkFrameIndex = -1;
  let walkClock = 0;

  const found = {
    lipstick: false,
    cream: false,
    lotion: false,
    earrings: false
  };
  const puzzleState = {};
  for (const sceneName of LOCATION_ORDER) {
    const puzzle = PUZZLES[sceneName];
    puzzleState[sceneName] = {
      clues: puzzle ? puzzle.clues.map(function () { return false; }) : [],
      unlocked: puzzle ? false : true,
      chestEl: null,
      clueEls: []
    };
  }
  let activeLockScene = null;
  let lockCode = "";
  const timers = Object.create(null);
  const keys = new Set();

  function later(key, fn, ms) {
    if (timers[key]) clearTimeout(timers[key]);
    timers[key] = window.setTimeout(fn, ms);
  }

  function clearTimers() {
    for (const key of Object.keys(timers)) {
      if (timers[key]) clearTimeout(timers[key]);
      delete timers[key];
    }
  }

  function preloadAssets() {
    for (const src of Object.values(sprites)) {
      if (Array.isArray(src)) {
        for (const frame of src) {
          const image = new Image();
          image.src = frame;
        }
      } else {
        const image = new Image();
        image.src = src;
      }
    }
    for (const gift of ALL_GIFTS) {
      const image = new Image();
      image.src = gift.image;
    }
    for (const scene of ["bedroom", "living", "beach"]) {
      const image = new Image();
      image.src = "game/bg-" + scene + ".jpg";
    }
  }

  function buildGiftSpots() {
    for (const gift of ALL_GIFTS) {
      const location = $('.game-location[data-location="' + gift.scene + '"]');
      const holder = location ? $("[data-spots]", location) : null;
      if (!holder) continue;

      const button = document.createElement("button");
      button.type = "button";
      button.className = "game-gift";
      if (!puzzleState[gift.scene].unlocked) button.classList.add("is-sealed");
      button.dataset.gift = gift.id;
      button.setAttribute("aria-label", "打开礼物：" + gift.name);
      button.style.setProperty("--gift-x", gift.x + "%");
      button.style.setProperty("--gift-y", gift.y + "%");
      button.style.setProperty("--gift-size", gift.size + "px");
      button.innerHTML =
        '<span class="game-gift__halo" aria-hidden="true"></span>' +
        '<span class="game-gift__box" aria-hidden="true"></span>' +
        '<span class="game-gift__bow" aria-hidden="true"></span>' +
        '<span class="game-gift__spark" aria-hidden="true">✦</span>' +
        '<span class="game-gift__label">一份礼物</span>';
      button.addEventListener("pointerdown", function (event) {
        event.stopPropagation();
      });
      button.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        handleGiftClick(gift.id);
      });
      holder.appendChild(button);
    }
  }

  function buildPuzzles() {
    for (const sceneName of LOCATION_ORDER) {
      const location = $('.game-location[data-location="' + sceneName + '"]');
      const holder = location ? $("[data-spots]", location) : null;
      const puzzle = PUZZLES[sceneName];
      const state = puzzleState[sceneName];
      if (!location || !holder || !puzzle || !state || !puzzle.chest) continue;

      const chest = document.createElement("button");
      chest.type = "button";
      chest.className = "game-chest";
      chest.dataset.scene = sceneName;
      chest.style.setProperty("--chest-x", puzzle.chest.x + "%");
      chest.style.setProperty("--chest-y", puzzle.chest.y + "%");
      chest.setAttribute("aria-label", "打开" + puzzle.title + "宝箱");
      chest.innerHTML =
        '<span class="game-chest__glow" aria-hidden="true"></span>' +
        '<span class="game-chest__lid" aria-hidden="true"></span>' +
        '<span class="game-chest__body" aria-hidden="true"></span>' +
        '<span class="game-chest__lock" aria-hidden="true">✦</span>' +
        '<span class="game-chest__spark" aria-hidden="true">✦</span>' +
        '<span class="game-chest__label">' + (puzzle.chestLabel || "星锁宝箱") + '</span>';
      chest.addEventListener("pointerdown", function (event) {
        event.stopPropagation();
      });
      chest.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        openLock(sceneName);
      });
      holder.appendChild(chest);
      state.chestEl = chest;

      puzzle.clues.forEach(function (clue, index) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "game-clue";
        button.dataset.scene = sceneName;
        button.dataset.clue = String(index);
        button.style.setProperty("--clue-x", clue.x + "%");
        button.style.setProperty("--clue-y", clue.y + "%");
        button.setAttribute("aria-label", "拾取" + puzzle.name + "第 " + (index + 1) + " 枚星光碎片");
        button.innerHTML =
          '<span class="game-clue__halo" aria-hidden="true"></span>' +
          '<span class="game-clue__glyph" aria-hidden="true">✦</span>' +
          '<span class="game-clue__label">星光碎片</span>';
        button.addEventListener("pointerdown", function (event) {
          event.stopPropagation();
        });
        button.addEventListener("click", function (event) {
          event.preventDefault();
          event.stopPropagation();
          collectClue(sceneName, index);
        });
        holder.appendChild(button);
        state.clueEls[index] = button;
      });
    }
  }

  function buildStorySpots() {
    for (const sceneName of LOCATION_ORDER) {
      const spots = STORY_SPOTS[sceneName] || [];
      const location = $('.game-location[data-location="' + sceneName + '"]');
      const holder = location ? $("[data-story-layer]", location) : null;
      if (!holder) continue;
      for (const spot of spots) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "game-story game-story--" + spot.type;
        button.dataset.story = spot.type;
        button.style.setProperty("--story-x", spot.x + "%");
        button.style.setProperty("--story-y", spot.y + "%");
        button.setAttribute("aria-label", spot.label);
        button.innerHTML =
          '<span class="game-story__halo" aria-hidden="true"></span>' +
          '<span class="game-story__flourish game-story__flourish--left" aria-hidden="true"></span>' +
          '<span class="game-story__icon" aria-hidden="true">' + (STORY_ICONS[spot.type] || "") + "</span>" +
          '<span class="game-story__label">' + spot.label + "</span>" +
          '<span class="game-story__flourish game-story__flourish--right" aria-hidden="true"></span>';
        button.addEventListener("pointerdown", function (event) {
          event.stopPropagation();
        });
        button.addEventListener("click", function (event) {
          event.preventDefault();
          event.stopPropagation();
          handleStoryClick(spot);
        });
        holder.appendChild(button);
      }
    }
  }

  function handleStoryClick(spot) {
    if (!isGameOpen || !isStarted || isPaused || isTransitioning || !spot) return;
    if (storyDistance(spot) <= storyThreshold()) {
      openStory(spot.type);
      return;
    }
    clearNear();
    hideGameGuide();
    showToast("去" + spot.label + "那里看看。", 1600);
    moveTarget = {
      x: spot.stand.x,
      y: spot.stand.y,
      onArrive: function () {
        if (!isPaused && !isTransitioning) openStory(spot.type);
      }
    };
  }

  function openStory(type) {
    if (!isGameOpen || !isStarted || isTransitioning) return;
    if (window.XmasStory && typeof window.XmasStory.open === "function") {
      isPaused = true;
      keys.clear();
      moveTarget = null;
      clearNear();
      gameCharacter.classList.remove("is-walking");
      hideGameGuide();
      if (type === "egg") {
        balconyEggSeen = true;
        updateTabs();
      }
      window.XmasStory.open(type);
    } else {
      showToast("互动界面正在准备中。", 1600);
    }
  }

  function buildExits() {
    for (const sceneName of LOCATION_ORDER) {
      const location = $('.game-location[data-location="' + sceneName + '"]');
      const holder = location ? $("[data-exits]", location) : null;
      if (!holder) continue;
      for (const exit of EXITS[sceneName]) {
        const side = exit.x < 50 ? "left" : "right";
        const button = document.createElement("button");
        button.type = "button";
        button.className = "game-exit game-exit--" + side;
        button.dataset.to = exit.to;
        button.setAttribute("aria-label", exit.label);
        button.style.setProperty("--exit-x", exit.x + "%");
        button.style.setProperty("--exit-y", exit.y + "%");
        button.innerHTML =
          '<span class="game-exit__portal" aria-hidden="true">' + (side === "left" ? "←" : "→") + "</span>" +
          '<span class="game-exit__label">' + exit.label + "</span>";
        button.addEventListener("pointerdown", function (event) {
          event.stopPropagation();
        });
        button.addEventListener("click", function (event) {
          event.preventDefault();
          event.stopPropagation();
          handleExitClick(exit.to);
        });
        holder.appendChild(button);
      }
    }
  }

  function buildAtmosphere() {
    const layer = $("#gameAtmosphere");
    if (!layer) return;
    layer.innerHTML = "";
    const colors = ["#ffe6b0", "#ffb2da", "#fff3dc", "#ffb4ca"];
    for (let i = 0; i < 26; i++) {
      const particle = document.createElement("span");
      const isSnow = i % 4 === 0;
      particle.className = "game-particle" + (isSnow ? " game-particle--snow" : "");
      if (!isSnow) particle.textContent = i % 7 === 0 ? "♥" : "✦";
      particle.style.setProperty("--top", rand(8, 92).toFixed(1) + "%");
      particle.style.setProperty("--left", rand(2, 98).toFixed(1) + "%");
      particle.style.setProperty("--size", rand(isSnow ? 2 : 5, isSnow ? 4 : 11).toFixed(1) + "px");
      particle.style.setProperty("--color", colors[i % colors.length]);
      particle.style.setProperty("--dur", rand(8, 17).toFixed(1) + "s");
      particle.style.setProperty("--delay", (-rand(0, 17)).toFixed(1) + "s");
      particle.style.setProperty("--drift", rand(-28, 28).toFixed(1) + "px");
      particle.style.setProperty("--opacity", isSnow ? "0.38" : "0.7");
      layer.appendChild(particle);
    }

    for (let i = 0; i < 7; i++) {
      const orb = document.createElement("span");
      orb.className = "game-particle game-particle--orb";
      orb.style.setProperty("--top", rand(12, 88).toFixed(1) + "%");
      orb.style.setProperty("--left", rand(4, 96).toFixed(1) + "%");
      orb.style.setProperty("--size", rand(70, 170).toFixed(0) + "px");
      orb.style.setProperty("--dur", rand(14, 28).toFixed(1) + "s");
      orb.style.setProperty("--delay", (-rand(0, 28)).toFixed(1) + "s");
      layer.appendChild(orb);
    }
  }

  function buildIntroFx() {
    if (!gameIntroFx) return;
    gameIntroFx.innerHTML = "";
    const colors = ["#ffe7b6", "#ffb5dc", "#fff7e8", "#ffc3d7"];
    for (let i = 0; i < 32; i++) {
      const particle = document.createElement("span");
      const isSnow = i % 5 === 0;
      particle.className = "game-intro__particle" + (isSnow ? " game-intro__particle--snow" : "");
      if (!isSnow) particle.textContent = i % 6 === 0 ? "♥" : "✦";
      particle.style.setProperty("--top", rand(8, 92).toFixed(1) + "%");
      particle.style.setProperty("--left", rand(3, 97).toFixed(1) + "%");
      particle.style.setProperty("--size", rand(isSnow ? 2 : 5, isSnow ? 4 : 12).toFixed(1) + "px");
      particle.style.setProperty("--color", colors[i % colors.length]);
      particle.style.setProperty("--dur", rand(9, 17).toFixed(1) + "s");
      particle.style.setProperty("--delay", (-rand(0, 17)).toFixed(1) + "s");
      particle.style.setProperty("--drift", rand(-26, 26).toFixed(1) + "px");
      particle.style.setProperty("--opacity", isSnow ? "0.42" : "0.78");
      gameIntroFx.appendChild(particle);
    }

    for (let i = 0; i < 6; i++) {
      const bokeh = document.createElement("span");
      bokeh.className = "game-intro__bokeh";
      bokeh.style.setProperty("--top", rand(8, 86).toFixed(1) + "%");
      bokeh.style.setProperty("--left", rand(38, 99).toFixed(1) + "%");
      bokeh.style.setProperty("--size", rand(90, 240).toFixed(0) + "px");
      bokeh.style.setProperty("--dur", rand(15, 26).toFixed(1) + "s");
      bokeh.style.setProperty("--delay", (-rand(0, 26)).toFixed(1) + "s");
      gameIntroFx.appendChild(bokeh);
    }
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function getGiftButton(id) {
    return $('.game-gift[data-gift="' + id + '"]');
  }

  function getSceneFound(sceneName) {
    return ALL_GIFTS.filter(function (gift) {
      return gift.scene === sceneName && found[gift.id];
    }).length;
  }

  function getSceneTotal(sceneName) {
    return ALL_GIFTS.filter(function (gift) {
      return gift.scene === sceneName;
    }).length;
  }

  function getFoundTotal() {
    return ALL_GIFTS.filter(function (gift) {
      return found[gift.id];
    }).length;
  }

  function updateTabs() {
    for (const sceneName of LOCATION_ORDER) {
      const tab = $('.game-tab[data-tab="' + sceneName + '"]');
      if (!tab) continue;
      const count = tab.querySelector("b");
      const f = getSceneFound(sceneName);
      const t = getSceneTotal(sceneName);
      if (sceneName === "balcony") {
        if (count) count.textContent = balconyEggSeen ? "已发现" : "彩蛋";
        tab.classList.toggle("is-current", sceneName === currentScene);
        tab.classList.toggle("is-complete", balconyEggSeen);
        continue;
      }
      if (count) count.textContent = f + " / " + t;
      tab.classList.toggle("is-current", sceneName === currentScene);
      tab.classList.toggle("is-complete", f >= t);
    }
    if (gameFoundCount) gameFoundCount.textContent = String(getFoundTotal());
  }

  function updateCharacterPosition() {
    if (!gameCharacter) return;
    const info = SCENE_INFO[currentScene];
    const bounds = info.bounds;
    const depth = clamp((charY - bounds.minY) / (bounds.maxY - bounds.minY), 0, 1);
    gameCharacter.style.left = charX.toFixed(2) + "%";
    gameCharacter.style.top = charY.toFixed(2) + "%";
    gameCharacter.style.setProperty("--depth-scale", (0.80 + depth * 0.20).toFixed(3));
  }

  function applySprite() {
    if (!gameCharacterImg) return;
    let src = sprites[facing] || sprites.front;
    if (facing === "side" && walkFrameIndex >= 0 && sprites.walk && sprites.walk[walkFrameIndex]) {
      src = sprites.walk[walkFrameIndex];
    }
    if (gameCharacterImg.getAttribute("src") !== src) {
      gameCharacterImg.setAttribute("src", src);
    }
    gameCharacterImg.classList.toggle("is-flipped", facing === "side" && flipped);
  }

  function updateWalkAnimation(dtMs, moving) {
    if (moving && facing === "side") {
      walkClock += dtMs;
      const nextFrame = Math.floor(walkClock / 118) % sprites.walk.length;
      if (nextFrame !== walkFrameIndex) {
        walkFrameIndex = nextFrame;
        applySprite();
      }
    } else if (walkFrameIndex !== -1) {
      walkFrameIndex = -1;
      walkClock = 0;
      applySprite();
    }
  }

  function isWalkable(x, y) {
    const info = SCENE_INFO[currentScene];
    if (!info) return false;
    const bounds = info.bounds;
    if (x < bounds.minX || x > bounds.maxX || y < bounds.minY || y > bounds.maxY) return false;
    const walls = info.walls || [];
    for (const wall of walls) {
      if (x > wall.x1 && x < wall.x2 && y > wall.y1 && y < wall.y2) return false;
    }
    return true;
  }

  function setFacing(dx, dy) {
    let nextFacing = facing;
    let nextFlipped = flipped;
    if (Math.abs(dx) > Math.abs(dy) * 0.58) {
      nextFacing = "side";
      nextFlipped = dx > 0;
    } else if (dy < 0) {
      nextFacing = "back";
      nextFlipped = false;
    } else {
      nextFacing = "front";
      nextFlipped = false;
    }
    if (nextFacing !== facing || nextFlipped !== flipped) {
      facing = nextFacing;
      flipped = nextFlipped;
      applySprite();
    }
  }

  function clampCharacter() {
    const bounds = SCENE_INFO[currentScene].bounds;
    charX = clamp(charX, bounds.minX, bounds.maxX);
    charY = clamp(charY, bounds.minY, bounds.maxY);
  }

  function moveCharacterWithKeys(dt) {
    let dx = 0;
    let dy = 0;
    if (keys.has("w") || keys.has("arrowup")) dy -= 1;
    if (keys.has("s") || keys.has("arrowdown")) dy += 1;
    if (keys.has("a") || keys.has("arrowleft")) dx -= 1;
    if (keys.has("d") || keys.has("arrowright")) dx += 1;

    if (!dx && !dy) return false;
    moveTarget = null;
    const length = Math.hypot(dx, dy);
    dx /= length;
    dy /= length;
    const speed = 27;
    const beforeX = charX;
    const beforeY = charY;
    const nextX = charX + dx * speed * dt;
    const nextY = charY + dy * speed * 0.62 * dt;
    if (isWalkable(nextX, nextY)) {
      charX = nextX;
      charY = nextY;
    } else if (isWalkable(nextX, charY)) {
      charX = nextX;
    } else if (isWalkable(charX, nextY)) {
      charY = nextY;
    }
    clampCharacter();
    setFacing(dx, dy);
    return Math.abs(charX - beforeX) > 0.002 || Math.abs(charY - beforeY) > 0.002;
  }

  function moveCharacterWithTarget(dt) {
    if (!moveTarget) return false;
    const dx = moveTarget.x - charX;
    const dy = moveTarget.y - charY;
    const distance = Math.hypot(dx, dy);
    if (distance < 0.75) {
      charX = moveTarget.x;
      charY = moveTarget.y;
      const callback = moveTarget.onArrive;
      moveTarget = null;
      clampCharacter();
      if (typeof callback === "function") callback();
      return false;
    }
    const step = Math.min(distance, 29 * dt);
    const nextX = charX + (dx / distance) * step;
    const nextY = charY + (dy / distance) * step;
    let moved = false;
    if (isWalkable(nextX, nextY)) {
      charX = nextX;
      charY = nextY;
      moved = true;
    } else if (isWalkable(nextX, charY)) {
      charX = nextX;
      moved = true;
    } else if (isWalkable(charX, nextY)) {
      charY = nextY;
      moved = true;
    }
    clampCharacter();
    setFacing(dx, dy);
    return moved;
  }

  function updateMovement(dtMs) {
    const dt = Math.min(0.05, dtMs / 1000);
    let moving = false;
    if (!isPaused && !isTransitioning) {
      moving = moveCharacterWithKeys(dt);
      if (!moving) moving = moveCharacterWithTarget(dt);
    }
    if (!moving && moveTarget && !isWalkable(moveTarget.x, moveTarget.y)) {
      moveTarget = null;
    }
    gameCharacter.classList.toggle("is-walking", moving);
    updateWalkAnimation(dtMs, moving);
    if (currentScene === "balcony" && !balconyEggSeen && !isPaused && !isTransitioning) {
      if (Math.abs(charX - 50) < 5.5 && Math.abs(charY - 82) < 5.5) {
        balconyEggSeen = true;
        updateTabs();
        openStory("egg");
      }
    }
  }

  function loop(now) {
    if (!isGameOpen || !isStarted) {
      rafId = 0;
      return;
    }
    const dt = Math.min(42, now - (lastTime || now));
    lastTime = now;
    updateMovement(dt);
    updateCharacterPosition();
    if (!isPaused && !isTransitioning) updateNearest();
    rafId = requestAnimationFrame(loop);
  }

  function startLoop() {
    if (rafId) return;
    lastTime = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function shellRect() {
    return gameShell.getBoundingClientRect();
  }

  function screenPointForCharacter() {
    const rect = shellRect();
    return {
      x: (charX / 100) * rect.width,
      y: (charY / 100) * rect.height
    };
  }

  function distanceToElement(element) {
    if (!element) return Infinity;
    const shell = shellRect();
    const rect = element.getBoundingClientRect();
    const point = screenPointForCharacter();
    return Math.hypot(
      point.x - (rect.left - shell.left + rect.width / 2),
      point.y - (rect.top - shell.top + rect.height / 2)
    );
  }

  function giftThreshold() {
    return shellRect().width < 760 ? 124 : 176;
  }

  function exitThreshold() {
    return shellRect().width < 760 ? 92 : 115;
  }

  function clueThreshold() {
    return shellRect().width < 760 ? 118 : 148;
  }

  function chestThreshold() {
    return shellRect().width < 760 ? 118 : 148;
  }

  function storyThreshold() {
    return shellRect().width < 760 ? 96 : 124;
  }

  function storyDistance(spot) {
    if (!spot || !spot.stand) return Infinity;
    const shell = shellRect();
    return Math.hypot(
      ((charX - spot.stand.x) / 100) * shell.width,
      ((charY - spot.stand.y) / 100) * shell.height
    );
  }

  function exitStandDistance(exit) {
    if (!exit) return Infinity;
    const stand = exit.stand || exit;
    const shell = shellRect();
    return Math.hypot(
      ((charX - stand.x) / 100) * shell.width,
      ((charY - stand.y) / 100) * shell.height
    );
  }

  function clueDistance(element) {
    if (!element) return Infinity;
    const shell = shellRect();
    const rect = element.getBoundingClientRect();
    const point = screenPointForCharacter();
    const targetX = rect.left - shell.left + rect.width / 2;
    const targetY = rect.top - shell.top + rect.height / 2;
    const dx = point.x - targetX;
    const dy = point.y - targetY;
    const reach = shell.height * 0.32;
    const vertical = Math.max(0, Math.abs(dy) - reach) * 0.55;
    return Math.hypot(dx, vertical);
  }

  function clearNear() {
    for (const element of $$(".game-gift.is-near, .game-exit.is-near, .game-clue.is-near, .game-chest.is-near, .game-story.is-near")) {
      element.classList.remove("is-near");
    }
  }

  function updateNearest() {
    if (!isStarted || isPaused || isTransitioning) {
      clearNear();
      nearest = null;
      return;
    }

    const activeLocation = $(".game-location.is-active");
    if (!activeLocation) return;

    const gifts = $$(".game-gift:not(.is-found):not(.is-sealed)", activeLocation);
    const exits = $$(".game-exit", activeLocation);
    const state = puzzleState[currentScene];
    let best = null;

    if (state && !state.unlocked) {
      state.clueEls.forEach(function (element, index) {
        if (!element || state.clues[index]) return;
        const distance = clueDistance(element);
        if (distance <= clueThreshold() && (!best || distance < best.distance)) {
          best = {
            type: "clue",
            index: index,
            element: element,
            distance: distance
          };
        }
      });

      if (state.chestEl) {
        const distance = distanceToElement(state.chestEl);
        if (distance <= chestThreshold() && (!best || distance < best.distance)) {
          best = {
            type: "chest",
            element: state.chestEl,
            distance: distance
          };
        }
      }
    }

    for (const element of gifts) {
      const distance = distanceToElement(element);
      if (distance <= giftThreshold() && (!best || distance < best.distance)) {
        best = {
          type: "gift",
          id: element.dataset.gift,
          element: element,
          distance: distance
        };
      }
    }

    for (const element of exits) {
      const exit = EXITS[currentScene].find(function (item) { return item.to === element.dataset.to; });
      const distance = exitStandDistance(exit);
      if (distance <= exitThreshold() && (!best || distance < best.distance)) {
        best = {
          type: "exit",
          to: element.dataset.to,
          element: element,
          distance: distance
        };
      }
    }

    const stories = $$(".game-story", activeLocation);
    const spots = STORY_SPOTS[currentScene] || [];
    for (const element of stories) {
      const spot = spots.find(function (item) { return item.type === element.dataset.story; });
      if (!spot) continue;
      const distance = storyDistance(spot);
      if (distance <= storyThreshold() && (!best || distance < best.distance)) {
        const label = $(".game-story__label", element);
        best = {
          type: "story",
          storyType: element.dataset.story,
          label: label ? label.textContent : "互动",
          element: element,
          distance: distance
        };
      }
    }

    clearNear();
    nearest = best;

    if (nearest) {
      nearest.element.classList.add("is-near");
      if (nearest.type === "gift") {
        gamePrompt.textContent = "发现一份礼物 · 按 E / 轻触打开";
      } else if (nearest.type === "clue") {
        gamePrompt.textContent = "发现一枚星光碎片 · 按 E / 轻触拾取";
      } else if (nearest.type === "chest") {
        const chestLabel = (PUZZLES[currentScene] && PUZZLES[currentScene].chestLabel) || "星锁宝箱";
        gamePrompt.textContent = "发现" + chestLabel + " · 按 E / 轻触打开";
      } else if (nearest.type === "story") {
        gamePrompt.textContent = "靠近「" + nearest.label + "」 · 按 E / 轻触互动";
      } else {
        gamePrompt.textContent = "前往「" + SCENE_INFO[nearest.to].name + "」 · 按 E / 轻触";
      }
      gamePrompt.classList.add("is-active");
      return;
    }

    gamePrompt.classList.remove("is-active");
    gamePrompt.textContent = puzzlePrompt(currentScene);
  }

  function handleGiftClick(id) {
    if (!isGameOpen || !isStarted || isPaused || isTransitioning) return;
    const gift = GAME_GIFTS[id];
    if (!gift || found[id] || !puzzleState[gift.scene].unlocked) return;
    const element = getGiftButton(id);
    if (!element) return;
    const distance = distanceToElement(element);
    if (distance <= giftThreshold()) {
      openGift(id);
      return;
    }

    showToast("再走近一点，就能拆开这份礼物。");
    const info = SCENE_INFO[gift.scene];
    const targetY = clamp(gift.y + 0.055, info.bounds.minY, info.bounds.maxY);
    moveTarget = {
      x: gift.x,
      y: targetY,
      onArrive: function () {
        if (distanceToElement(element) <= giftThreshold()) openGift(id);
      }
    };
  }

  function handleExitClick(to) {
    if (!isGameOpen || !isStarted || isPaused || isTransitioning) return;
    if (!SCENE_INFO[to] || to === currentScene) return;
    const exit = EXITS[currentScene].find(function (item) {
      return item.to === to;
    });
    if (!exit) return;
    const element = $('.game-exit[data-to="' + to + '"]', $(".game-location.is-active"));
    if (element && exitStandDistance(exit) <= exitThreshold()) {
      changeScene(to);
      return;
    }

    showToast("沿着星光，去" + SCENE_INFO[to].name + "。");
    const stand = exit.stand || { x: exit.x, y: exit.y };
    moveTarget = {
      x: stand.x,
      y: stand.y,
      onArrive: function () {
        if (element) changeScene(to);
      }
    };
  }

  function puzzlePrompt(sceneName) {
    if (sceneName === "balcony") {
      return balconyEggSeen
        ? "琳喵喵已经来过了，去海边吧。"
        : "走到阳台中央，看看夜色里的琳喵喵。";
    }
    const state = puzzleState[sceneName];
    if (!state || state.unlocked) {
      const remaining = ALL_GIFTS.filter(function (gift) {
        return gift.scene === sceneName && !found[gift.id];
      });
      if (!remaining.length) return "这里的礼物都找到了，去星门那边看看。";
      return SCENE_INFO[sceneName].hint;
    }

    if (!PUZZLES[sceneName].clues.length) {
      return "最后一关是时间密码，去打开时间宝箱。";
    }

    const clues = state.clues.filter(Boolean).length;
    if (clues < 3) {
      return "先找齐 3 枚星光碎片，再去打开星锁宝箱。";
    }
    return "三枚碎片齐了，去打开星锁宝箱。";
  }

  function updateLockUI() {
    if (!activeLockScene) return;
    const state = puzzleState[activeLockScene];
    const puzzle = PUZZLES[activeLockScene];
    if (!state || !puzzle) return;

    if (lockSlots) {
      const slots = $$("span", lockSlots);
      slots.forEach(function (slot, index) {
        slot.textContent = lockCode[index] || "·";
        slot.classList.toggle("is-filled", Boolean(lockCode[index]));
      });
    }

    if (lockClue) {
      if (!puzzle.clues.length) {
        lockClue.textContent = "时间密码 · 我们在一起的时间 " + (puzzle.timeHint || "07:25");
      } else {
        const foundCount = state.clues.filter(Boolean).length;
        const known = puzzle.code.split("").map(function (digit, index) {
          return state.clues[index] ? digit : "?";
        });
        lockClue.textContent = foundCount >= 3
          ? "三枚碎片拼出：" + known.join(" · ")
          : "星光碎片 " + foundCount + " / 3 · 已知：" + known.join(" · ");
      }
    }
  }

  function openLock(sceneName) {
    if (!isGameOpen || !isStarted || isTransitioning) return;
    if (gameGiftModal.classList.contains("is-open") || gameComplete.classList.contains("is-open")) return;
    if (sceneName !== currentScene) return;

    const state = puzzleState[sceneName];
    const puzzle = PUZZLES[sceneName];
    if (!state || !puzzle) return;

    if (state.unlocked) {
      showToast("宝箱已经打开了，礼物正在发光。", 2200);
      return;
    }

    isPaused = true;
    keys.clear();
    moveTarget = null;
    clearNear();
    gameCharacter.classList.remove("is-walking");
    hideGameGuide();
    activeLockScene = sceneName;
    lockCode = "";

    lockSceneName.textContent = puzzle.name;
    lockTitle.textContent = puzzle.title;
    lockCopy.textContent = puzzle.copy;
    lockFeedback.textContent = "";
    gameLockCard.classList.remove("is-shaking", "is-unlocked");
    updateLockUI();
    gameLock.classList.add("is-open");
    gameLock.setAttribute("aria-hidden", "false");
    if (lockClose) lockClose.focus({ preventScroll: true });
  }

  function closeLock() {
    if (!activeLockScene) return;
    gameLock.classList.remove("is-open");
    gameLock.setAttribute("aria-hidden", "true");
    gameLockCard.classList.remove("is-shaking", "is-unlocked");
    activeLockScene = null;
    lockCode = "";
    isPaused = false;
    keys.clear();
    gameShell.focus({ preventScroll: true });
    updateNearest();
  }

  function pressLockDigit(digit) {
    if (!activeLockScene || lockCode.length >= 3) return;
    lockCode += String(digit);
    lockFeedback.textContent = "";
    updateLockUI();
  }

  function backspaceLock() {
    if (!activeLockScene) return;
    lockCode = lockCode.slice(0, -1);
    lockFeedback.textContent = "";
    updateLockUI();
  }

  function clearLock() {
    if (!activeLockScene) return;
    lockCode = "";
    lockFeedback.textContent = "";
    updateLockUI();
  }

  function unlockScene(sceneName) {
    const state = puzzleState[sceneName];
    const puzzle = PUZZLES[sceneName];
    if (!state || !puzzle || state.unlocked) return;

    state.unlocked = true;
    if (state.chestEl) {
      state.chestEl.classList.add("is-open");
      state.chestEl.setAttribute("aria-label", puzzle.title + "已开启");
      const label = $(".game-chest__label", state.chestEl);
      if (label) label.textContent = "宝箱已开启";
    }

    const location = $('.game-location[data-location="' + sceneName + '"]');
    if (location) {
      for (const button of $$(".game-gift", location)) {
        button.classList.remove("is-sealed");
        button.classList.add("is-revealed");
      }
    }

    if (activeLockScene === sceneName) {
      gameLock.classList.remove("is-open");
      gameLock.setAttribute("aria-hidden", "true");
      gameLockCard.classList.remove("is-shaking", "is-unlocked");
      activeLockScene = null;
      lockCode = "";
      isPaused = false;
      gameShell.focus({ preventScroll: true });
    }

    showToast(puzzle.good, 3200);
    updateTabs();
    updateNearest();
  }

  function submitLock() {
    if (!activeLockScene) return;
    const state = puzzleState[activeLockScene];
    const puzzle = PUZZLES[activeLockScene];
    if (!state || !puzzle) return;

    if (lockCode.length < 3) {
      lockFeedback.textContent = "还差 " + (3 - lockCode.length) + " 位星光。";
      if (window.XmasUI) window.XmasUI.play("error");
      return;
    }

    if (lockCode === puzzle.code) {
      lockFeedback.textContent = "密码正确 · 宝箱开启";
      gameLockCard.classList.add("is-unlocked");
      if (window.XmasUI) window.XmasUI.play("unlock");
      later("unlockScene", function () {
        if (activeLockScene) unlockScene(activeLockScene);
      }, 680);
      return;
    }

    lockFeedback.textContent = "密码不对，再听听星光的声音。";
    gameLockCard.classList.add("is-shaking");
    if (window.XmasUI) window.XmasUI.play("error");
    later("lockShake", function () {
      gameLockCard.classList.remove("is-shaking");
      lockCode = "";
      updateLockUI();
    }, 520);
  }

  function collectClue(sceneName, index) {
    if (!isGameOpen || !isStarted || isTransitioning) return;
    if (sceneName !== currentScene) return;
    const state = puzzleState[sceneName];
    const puzzle = PUZZLES[sceneName];
    if (!state || !puzzle || !state.clueEls[index] || state.clues[index]) return;

    state.clues[index] = true;
    const element = state.clueEls[index];
    element.classList.add("is-found");
    const label = $(".game-clue__label", element);
    if (label) label.textContent = "已拾取";
    showToast("第 " + (index + 1) + " 枚星光碎片：" + puzzle.clues[index].hint, 3200);
    if (state.clues.every(Boolean)) {
      showToast("三枚碎片齐了，去打开星锁宝箱。", 3000);
    }
    updateLockUI();
    updateNearest();
  }

  function renderNotebook() {
    if (!notebookList) return;
    notebookList.innerHTML = LOCATION_ORDER.map(function (sceneName) {
      const puzzle = PUZZLES[sceneName];
      const state = puzzleState[sceneName];
      if (!puzzle || !state) return "";
      const hasClues = puzzle.clues.length > 0;
      const foundCount = state.clues.filter(Boolean).length;
      const status = state.unlocked
        ? "宝箱已开启"
        : hasClues
          ? "碎片 " + foundCount + " / 3"
          : "时间密码 " + (puzzle.timeHint || "07:25");
      const digits = hasClues
        ? puzzle.code.split("").map(function (digit, index) {
            return state.clues[index]
              ? '<span class="is-found">' + digit + "</span>"
              : "<span>?</span>";
          }).join("")
        : puzzle.code.split("").map(function (digit) {
            return '<span class="is-found">' + digit + "</span>";
          }).join("");
      return '<div class="game-notebook__scene' + (state.unlocked ? " is-open" : "") + '">' +
        '<div class="game-notebook__head"><strong>' + puzzle.name + "</strong><em>" + status + "</em></div>" +
        '<div class="game-notebook__slots">' + digits + "</div>" +
        "</div>";
    }).join("");
  }

  function openNotebook() {
    if (!isGameOpen || !isStarted || isTransitioning || isPaused) return;
    if (gameGiftModal.classList.contains("is-open") || gameComplete.classList.contains("is-open") || gameLock.classList.contains("is-open")) return;
    isPaused = true;
    keys.clear();
    moveTarget = null;
    clearNear();
    gameCharacter.classList.remove("is-walking");
    hideGameGuide();
    renderNotebook();
    gameNotebook.classList.add("is-open");
    gameNotebook.setAttribute("aria-hidden", "false");
    notebookClose.focus({ preventScroll: true });
  }

  function closeNotebook() {
    if (!gameNotebook.classList.contains("is-open")) return;
    gameNotebook.classList.remove("is-open");
    gameNotebook.setAttribute("aria-hidden", "true");
    isPaused = false;
    keys.clear();
    gameShell.focus({ preventScroll: true });
    updateNearest();
  }

  function playGameBgm() {
    if (!gameBgm) return null;
    gameBgm.volume = 0.6;
    const attempt = gameBgm.play();
    if (attempt && typeof attempt.catch === "function") {
      attempt.catch(function () {});
    }
    return attempt;
  }

  function armGameBgm() {
    if (!gameBgm) return;
    let released = false;
    const release = function () {
      if (released) return;
      released = true;
      document.removeEventListener("pointerdown", startOnGesture, true);
      document.removeEventListener("keydown", startOnGesture, true);
      document.removeEventListener("touchstart", startOnGesture, true);
    };
    const startOnGesture = function () {
      const retry = playGameBgm();
      if (retry && typeof retry.then === "function") {
        retry.then(release).catch(function () {});
      }
    };
    const initial = playGameBgm();
    if (initial && typeof initial.then === "function") {
      initial.then(release).catch(function () {});
    }
    document.addEventListener("pointerdown", startOnGesture, true);
    document.addEventListener("keydown", startOnGesture, true);
    document.addEventListener("touchstart", startOnGesture, true);
  }

  function openFilmEnding() {
    if (!isGameOpen) return;
    hideGameGuide();
    isPaused = true;
    keys.clear();
    gameComplete.classList.remove("is-open");
    gameComplete.setAttribute("aria-hidden", "true");
    if (window.XmasFilm && typeof window.XmasFilm.open === "function") {
      window.XmasFilm.open("game");
    } else {
      closeGame();
    }
  }

  function openGift(id) {
    const gift = GAME_GIFTS[id];
    const element = getGiftButton(id);
    if (!gift || found[id] || !element || !puzzleState[gift.scene].unlocked) return;

    found[id] = true;
    element.classList.remove("is-near");
    element.classList.add("is-found");
    isPaused = true;
    keys.clear();
    moveTarget = null;
    clearNear();
    gameCharacter.classList.remove("is-walking");
    hideGameGuide();
    updateTabs();

    giftModalEyebrow.textContent = "STAR GIFT · " + String(gift.order).padStart(2, "0") + " / 04";
    giftModalWhere.textContent = gift.where;
    giftModalTitle.textContent = "第" + gift.order + "件礼物 · " + gift.name;
    giftModalCopy.textContent = gift.copy;
    giftModalImage.src = gift.image;
    giftModalImage.alt = gift.name + "的礼物截图";
    giftModalButton.textContent = getFoundTotal() >= TOTAL_GIFTS ? "收下最后一份心意" : "收下这份心意";
    gameGiftModal.classList.add("is-open");
    gameGiftModal.setAttribute("aria-hidden", "false");
    giftModalButton.focus({ preventScroll: true });
    gamePrompt.classList.remove("is-active");
    gamePrompt.textContent = "小星找到了「" + gift.name + "」。";
  }

  function closeGiftModal() {
    if (!gameGiftModal.classList.contains("is-open")) return;
    gameGiftModal.classList.remove("is-open");
    gameGiftModal.setAttribute("aria-hidden", "true");
    isPaused = false;
    moveTarget = null;
    if (getFoundTotal() >= TOTAL_GIFTS) {
      later("complete", showComplete, 420);
    } else {
      gameShell.focus({ preventScroll: true });
      updateNearest();
    }
  }

  function showComplete() {
    if (!isGameOpen) return;
    if (gameCompleteGrid) {
      gameCompleteGrid.innerHTML = ALL_GIFTS.map(function (gift) {
        return '<div class="game-complete__thumb"><img src="' + gift.image + '" alt="' + gift.name + '的礼物截图" /><span>' + gift.name + '</span></div>';
      }).join("");
    }
    hideGameGuide();
    isPaused = true;
    keys.clear();
    gameComplete.classList.add("is-open");
    gameComplete.setAttribute("aria-hidden", "false");
    gameCompleteReturn.focus({ preventScroll: true });
  }

  function hideComplete() {
    if (!gameComplete.classList.contains("is-open")) return;
    gameComplete.classList.remove("is-open");
    gameComplete.setAttribute("aria-hidden", "true");
    isPaused = false;
    keys.clear();
    gameShell.focus({ preventScroll: true });
  }

  function changeScene(to) {
    if (!isGameOpen || isTransitioning || !isStarted) return;
    if (!SCENE_INFO[to] || to === currentScene) return;

    const from = currentScene;
    isTransitioning = true;
    isPaused = true;
    moveTarget = null;
    clearNear();
    hideGameGuide();
    gameCharacter.classList.remove("is-visible");
    gameCharacter.classList.remove("is-walking");
    gameTransitionLabel.textContent = "前往 · " + SCENE_INFO[to].name;
    gameTransition.classList.add("is-active");
    gameTransition.setAttribute("aria-hidden", "false");

    later("sceneSwap", function () {
      if (!isGameOpen) return;
      currentScene = to;
      for (const location of gameLocations) {
        location.classList.toggle("is-active", location.dataset.location === to);
      }
      const arrival = (ARRIVALS[to] && ARRIVALS[to][from]) || SCENE_INFO[to].start;
      charX = arrival.x;
      charY = arrival.y;
      facing = "front";
      flipped = false;
      applySprite();
      updateCharacterPosition();
      updateTabs();
      gameCharacter.classList.add("is-visible");
      gamePrompt.classList.remove("is-active");
      gamePrompt.textContent = puzzlePrompt(to);
    }, 580);

    later("sceneReveal", function () {
      if (!isGameOpen) return;
      gameTransition.classList.remove("is-active");
      gameTransition.setAttribute("aria-hidden", "true");
      isTransitioning = false;
      isPaused = false;
      gameShell.focus({ preventScroll: true });
      showToast(puzzlePrompt(to), 3000);
      updateNearest();
    }, 1320);
  }

  function showToast(message, duration) {
    if (!gameToast) return;
    gameToast.textContent = message;
    gameToast.classList.add("is-visible");
    later("toast", function () {
      gameToast.classList.remove("is-visible");
    }, duration || 2600);
  }

  function flashGame() {
    if (!transitionFlash) return;
    transitionFlash.classList.remove("is-flashing");
    void transitionFlash.offsetWidth;
    transitionFlash.classList.add("is-flashing");
    later("flash", function () {
      transitionFlash.classList.remove("is-flashing");
    }, 1400);
  }

  function hideGameGuide() {
    if (!gameGuide) return;
    gameGuide.classList.remove("is-visible");
    if (timers.guide) {
      clearTimeout(timers.guide);
      delete timers.guide;
    }
  }

  function showGameGuide(target, caption) {
    if (!target || !isGameOpen) return;
    const shell = shellRect();
    const targetRect = target.getBoundingClientRect();
    const charPoint = screenPointForCharacter();
    const targetX = targetRect.left - shell.left + targetRect.width / 2;
    const targetY = targetRect.top - shell.top + targetRect.height / 2;
    const dx = targetX - charPoint.x;
    const dy = targetY - charPoint.y;
    const distance = Math.max(1, Math.hypot(dx, dy));
    const bow = distance > 340 ? 70 : 34;
    const nx = -dy / distance;
    const ny = dx / distance;
    const c1x = charPoint.x + dx * 0.25 + nx * bow;
    const c1y = charPoint.y + dy * 0.25 + ny * bow;
    const c2x = charPoint.x + dx * 0.7 + nx * bow * 0.7;
    const c2y = charPoint.y + dy * 0.7 + ny * bow * 0.7;
    const d = "M " + charPoint.x.toFixed(1) + " " + charPoint.y.toFixed(1) +
      " C " + c1x.toFixed(1) + " " + c1y.toFixed(1) +
      " " + c2x.toFixed(1) + " " + c2y.toFixed(1) +
      " " + targetX.toFixed(1) + " " + targetY.toFixed(1);

    gameGuideSvg.setAttribute("viewBox", "0 0 " + shell.width + " " + shell.height);
    gameGuidePath.setAttribute("d", d);
    gameGuideGlow.setAttribute("d", d);
    gameGuideEnd.style.left = targetX.toFixed(1) + "px";
    gameGuideEnd.style.top = targetY.toFixed(1) + "px";
    gameGuideCaption.textContent = caption || "星光在说：往这边走";
    gameGuideCaption.style.left = clamp((charPoint.x + targetX) / 2 - 90, 18, shell.width - 200).toFixed(1) + "px";
    gameGuideCaption.style.top = clamp((charPoint.y + targetY) / 2 - 36, 90, shell.height - 120).toFixed(1) + "px";

    gameGuideStars.innerHTML = "";
    const length = gameGuidePath.getTotalLength();
    const count = Math.round(clamp(length / 58, 5, 13));
    for (let i = 0; i < count; i++) {
      const ratio = (i + 0.5) / count;
      const point = gameGuidePath.getPointAtLength(ratio * length);
      const star = document.createElement("span");
      star.className = "game-guide__star";
      star.textContent = i % 4 === 0 ? "✧" : "✦";
      star.style.left = point.x.toFixed(1) + "px";
      star.style.top = point.y.toFixed(1) + "px";
      star.style.setProperty("--size", (5 + (i % 4) * 1.2).toFixed(1) + "px");
      star.style.setProperty("--delay", (0.3 + ratio * 0.8).toFixed(2) + "s");
      star.style.setProperty("--twinkle", (2.2 + (i % 5) * 0.3).toFixed(2) + "s");
      gameGuideStars.appendChild(star);
    }

    gameGuide.classList.add("is-visible");
    later("guide", function () {
      gameGuide.classList.remove("is-visible");
    }, 3600);
  }

  function handleHint() {
    if (!isGameOpen || !isStarted || isPaused || isTransitioning) return;

    if (currentScene === "balcony" && !balconyEggSeen) {
      const egg = $('.game-story[data-story="egg"]', $(".game-location.is-active"));
      showGameGuide(egg, "去阳台中央看看");
      showToast("走到阳台中央，琳喵喵在夜色里等你。", 2600);
      return;
    }

    const puzzle = puzzleState[currentScene];
    if (puzzle && !puzzle.unlocked) {
      if (!PUZZLES[currentScene].clues.length) {
        showGameGuide(puzzle.chestEl, "去打开时间宝箱");
        showToast("最后一关不用找碎片，去输入我们在一起的时间 07:25。", 3000);
        return;
      }
      const clueIndex = puzzle.clues.findIndex(function (value) { return !value; });
      if (clueIndex >= 0) {
        showGameGuide(puzzle.clueEls[clueIndex], "星光在说：先找碎片");
        showToast("先找到三枚星光碎片，密码就藏在它们的数字里。", 2600);
        return;
      }
      showGameGuide(puzzle.chestEl, "去打开星锁宝箱");
      showToast("三枚碎片齐了，去打开星锁宝箱吧。", 2400);
      return;
    }

    const localGifts = ALL_GIFTS.filter(function (gift) {
      return gift.scene === currentScene && !found[gift.id];
    });

    if (localGifts.length) {
      let best = localGifts[0];
      let bestDistance = Infinity;
      for (const gift of localGifts) {
        const element = getGiftButton(gift.id);
        const distance = distanceToElement(element);
        if (distance < bestDistance) {
          best = gift;
          bestDistance = distance;
        }
      }
      const element = getGiftButton(best.id);
      showGameGuide(element, "星光在说：往这边走");
      showToast("小星感应到「" + best.name + "」就在附近。", 2200);
      return;
    }

    const remainingScenes = LOCATION_ORDER.filter(function (sceneName) {
      return ALL_GIFTS.some(function (gift) {
        return gift.scene === sceneName && !found[gift.id];
      });
    });

    if (!remainingScenes.length) {
      showComplete();
      return;
    }

    let exit = EXITS[currentScene].find(function (item) {
      return remainingScenes.includes(item.to);
    });
    if (!exit) exit = EXITS[currentScene][0];
    if (!exit) return;
    const exitElement = $('.game-exit[data-to="' + exit.to + '"]', $(".game-location.is-active"));
    showGameGuide(exitElement, "这个房间的礼物找齐了，去下一站吧");
    showToast("去「" + SCENE_INFO[exit.to].name + "」看看吧。", 2200);
  }

  function interact() {
    if (!isGameOpen || !isStarted || isPaused || isTransitioning || !nearest) return;
    if (nearest.type === "gift") openGift(nearest.id);
    else if (nearest.type === "exit") changeScene(nearest.to);
    else if (nearest.type === "clue") collectClue(currentScene, nearest.index);
    else if (nearest.type === "chest") openLock(currentScene);
    else if (nearest.type === "story") openStory(nearest.storyType);
  }

  function resetPuzzles() {
    for (const sceneName of LOCATION_ORDER) {
      const state = puzzleState[sceneName];
      const puzzle = PUZZLES[sceneName];
      if (!state || !puzzle) continue;
      state.clues = puzzle.clues.map(function () { return false; });
      state.unlocked = false;
      if (state.chestEl) {
        state.chestEl.classList.remove("is-open");
        state.chestEl.setAttribute("aria-label", "打开" + puzzle.title + "宝箱");
        const label = $(".game-chest__label", state.chestEl);
        if (label) label.textContent = puzzle.chestLabel || "星锁宝箱";
      }
      state.clueEls.forEach(function (element) {
        if (!element) return;
        element.classList.remove("is-found");
        const label = $(".game-clue__label", element);
        if (label) label.textContent = "星光碎片";
      });
    }
    for (const gift of ALL_GIFTS) {
      const button = getGiftButton(gift.id);
      if (!button) continue;
      button.classList.add("is-sealed");
      button.classList.remove("is-revealed");
    }
    activeLockScene = null;
    lockCode = "";
    gameLock.classList.remove("is-open");
    gameLock.setAttribute("aria-hidden", "true");
    gameLockCard.classList.remove("is-shaking", "is-unlocked");
  }

  function resetGame() {
    for (const gift of ALL_GIFTS) {
      found[gift.id] = false;
      const button = getGiftButton(gift.id);
      if (button) {
        button.classList.remove("is-found", "is-near");
      }
    }
    for (const exit of $$(".game-exit")) exit.classList.remove("is-near");

    isStarted = false;
    isPaused = false;
    isTransitioning = false;
    currentScene = "bedroom";
    charX = SCENE_INFO.bedroom.start.x;
    charY = SCENE_INFO.bedroom.start.y;
    facing = "front";
    flipped = false;
    moveTarget = null;
    nearest = null;
    keys.clear();
    balconyEggSeen = false;
    walkFrameIndex = -1;
    walkClock = 0;

    for (const location of gameLocations) {
      location.classList.toggle("is-active", location.dataset.location === "bedroom");
    }
    gameCharacter.classList.remove("is-visible", "is-walking");
    gameCharacterImg.classList.remove("is-flipped");
    gameCharacterImg.setAttribute("src", sprites.front);
    updateCharacterPosition();
    applySprite();
    updateTabs();

    gameIntro.classList.remove("is-leaving");
    gameIntro.setAttribute("aria-hidden", "false");
    gameGiftModal.classList.remove("is-open");
    gameGiftModal.setAttribute("aria-hidden", "true");
    gameComplete.classList.remove("is-open");
    gameComplete.setAttribute("aria-hidden", "true");
    gameNotebook.classList.remove("is-open");
    gameNotebook.setAttribute("aria-hidden", "true");
    gameTransition.classList.remove("is-active");
    gameTransition.setAttribute("aria-hidden", "true");
    resetPuzzles();
    hideGameGuide();
    gameToast.classList.remove("is-visible");
    gamePrompt.classList.remove("is-active");
    gamePrompt.textContent = puzzlePrompt("bedroom");
    gameShell.focus({ preventScroll: true });
  }

  function openGame(trigger) {
    if (isGameOpen) return;
    if (!treeScene.classList.contains("is-active")) return;
    if (document.body.classList.contains("album-open") || document.body.classList.contains("film-open")) return;

    clearTimers();
    isGameOpen = true;
    entryButton = trigger || null;
    savedTreeAngle = window.XmasTree ? window.XmasTree.getAngle() : null;
    resetGame();

    document.body.classList.add("game-open");
    playGameBgm();
    treeScene.setAttribute("inert", "");
    treeScene.classList.add("is-behind");
    gameScene.classList.add("is-active");
    gameScene.setAttribute("aria-hidden", "false");
    flashGame();

    later("treeStop", function () {
      treeScene.classList.remove("is-active");
      treeScene.setAttribute("aria-hidden", "true");
      if (window.XmasTree) window.XmasTree.stop();
    }, 950);

    later("introFocus", function () {
      if (isGameOpen && !isStarted) gameStart.focus({ preventScroll: true });
    }, 850);
  }

  function startGame() {
    if (!isGameOpen || isStarted) return;
    playGameBgm();
    isStarted = true;
    isPaused = false;
    gameIntro.classList.add("is-leaving");
    gameIntro.setAttribute("aria-hidden", "true");
    gameCharacter.classList.add("is-visible");
    gameShell.focus({ preventScroll: true });
    updateNearest();
    startLoop();
    showToast("先找齐三枚星光碎片，再打开星锁宝箱。", 3200);
  }

  function closeGame() {
    if (!isGameOpen) return;
    isGameOpen = false;
    isStarted = false;
    isPaused = true;
    isTransitioning = false;
    stopLoop();
    clearTimers();
    keys.clear();
    moveTarget = null;
    nearest = null;
    hideGameGuide();
    clearNear();
    gameGiftModal.classList.remove("is-open");
    gameGiftModal.setAttribute("aria-hidden", "true");
    gameComplete.classList.remove("is-open");
    gameComplete.setAttribute("aria-hidden", "true");
    gameLock.classList.remove("is-open");
    gameLock.setAttribute("aria-hidden", "true");
    gameNotebook.classList.remove("is-open");
    gameNotebook.setAttribute("aria-hidden", "true");
    activeLockScene = null;
    lockCode = "";
    gameTransition.classList.remove("is-active");
    gameTransition.setAttribute("aria-hidden", "true");
    gameToast.classList.remove("is-visible");
    gameCharacter.classList.remove("is-visible", "is-walking");
    gameScene.classList.remove("is-active");
    gameScene.setAttribute("aria-hidden", "true");
    document.body.classList.remove("game-open");

    treeScene.removeAttribute("inert");
    treeScene.classList.remove("is-behind");
    treeScene.classList.add("is-active");
    treeScene.setAttribute("aria-hidden", "false");
    if (window.XmasTree) {
      window.XmasTree.start(true);
      if (savedTreeAngle !== null && Number.isFinite(savedTreeAngle)) {
        window.XmasTree.setAngle(savedTreeAngle);
      }
    }

    const target = entryButton && entryButton.isConnected
      ? entryButton
      : document.getElementById("memoryStarGame");
    later("focus", function () {
      if (!isGameOpen && target) target.focus({ preventScroll: true });
    }, 700);
  }

  function addMovementKey(event) {
    const key = event.key.toLowerCase();
    if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
      event.preventDefault();
      keys.add(key);
    }
  }

  function setupEvents() {
    for (const button of $$("[data-open-game]")) {
      button.addEventListener("pointerdown", function (event) {
        event.stopPropagation();
      });
      button.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        openGame(button);
      });
    }

    gameStart.addEventListener("click", startGame);
    gameIntroBack.addEventListener("click", closeGame);
    gameClose.addEventListener("click", closeGame);
    gameHint.addEventListener("click", handleHint);
    gameCompleteStay.addEventListener("click", hideComplete);
    gameCompleteReturn.addEventListener("click", openFilmEnding);

    giftModalClose.addEventListener("click", closeGiftModal);
    giftModalButton.addEventListener("click", closeGiftModal);
    for (const element of $$("[data-gift-close]")) {
      element.addEventListener("click", closeGiftModal);
    }

    lockClose.addEventListener("click", closeLock);
    lockClear.addEventListener("click", clearLock);
    lockSubmit.addEventListener("click", submitLock);
    gameNotebookBtn.addEventListener("click", openNotebook);
    notebookClose.addEventListener("click", closeNotebook);
    notebookDone.addEventListener("click", closeNotebook);
    for (const element of $$("[data-notebook-close]")) {
      element.addEventListener("click", closeNotebook);
    }
    for (const element of $$("[data-lock-close]")) {
      element.addEventListener("click", closeLock);
    }
    for (const button of $$("[data-lock-key]")) {
      button.addEventListener("click", function () {
        pressLockDigit(button.dataset.lockKey);
      });
    }
    for (const button of $$("[data-lock-back]")) {
      button.addEventListener("click", backspaceLock);
    }

    gameShell.addEventListener("pointerdown", function (event) {
      if (!isGameOpen || !isStarted || isPaused || isTransitioning) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if (event.target.closest("button, a, .game-header, .game-bottom, .game-intro, .game-modal, .game-complete, .game-lock, .game-transition, .game-guide, .game-hint")) return;
      const shell = shellRect();
      const xPercent = ((event.clientX - shell.left) / shell.width) * 100;
      const yPercent = ((event.clientY - shell.top) / shell.height) * 100;
      const bounds = SCENE_INFO[currentScene].bounds;
      moveTarget = {
        x: clamp(xPercent, bounds.minX, bounds.maxX),
        y: clamp(yPercent, bounds.minY, bounds.maxY),
        onArrive: null
      };
      const spark = document.createElement("span");
      spark.className = "game-click-spark";
      spark.textContent = "✦";
      spark.style.left = (event.clientX - shell.left) + "px";
      spark.style.top = (event.clientY - shell.top) + "px";
      gameShell.appendChild(spark);
      window.setTimeout(function () {
        spark.remove();
      }, 700);
    });

    document.addEventListener("keydown", function (event) {
      if (!isGameOpen) return;
      if (document.body.classList.contains("film-open") || document.body.classList.contains("story-open")) return;

      if (gameLock.classList.contains("is-open")) {
        if (/^[0-9]$/.test(event.key)) {
          event.preventDefault();
          pressLockDigit(event.key);
          return;
        }
        if (event.key === "Backspace") {
          event.preventDefault();
          backspaceLock();
          return;
        }
        if (event.key === "Enter") {
          event.preventDefault();
          submitLock();
          return;
        }
        if (event.key === "Escape") {
          event.preventDefault();
          closeLock();
          return;
        }
        return;
      }

      if (gameNotebook.classList.contains("is-open")) {
        if (event.key === "Escape") {
          event.preventDefault();
          closeNotebook();
        }
        return;
      }

      if (event.key === "Escape") {
        event.preventDefault();
        if (gameGiftModal.classList.contains("is-open")) {
          closeGiftModal();
          return;
        }
        if (gameComplete.classList.contains("is-open")) {
          hideComplete();
          return;
        }
        closeGame();
        return;
      }

      if (!isStarted) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          startGame();
        }
        return;
      }

      if (event.key === "e" || event.key === "E") {
        event.preventDefault();
        interact();
        return;
      }

      if (isPaused || isTransitioning) return;
      addMovementKey(event);
    });

    document.addEventListener("keyup", function (event) {
      if (!isGameOpen) return;
      keys.delete(event.key.toLowerCase());
    });

    window.addEventListener("blur", function () {
      keys.clear();
    });

    window.addEventListener("resize", function () {
      if (isGameOpen) {
        hideGameGuide();
        updateCharacterPosition();
      }
    });
  }

  function init() {
    armGameBgm();
    preloadAssets();
    buildGiftSpots();
    buildPuzzles();
    buildStorySpots();
    buildExits();
    buildAtmosphere();
    buildIntroFx();
    setupEvents();
    updateTabs();
    updateCharacterPosition();
    applySprite();
  }

  init();

  window.XmasGame = {
    open: openGame,
    close: closeGame,
    isOpen: function () { return isGameOpen; },
    resumeFromStory: function () {
      isPaused = false;
      keys.clear();
      gameShell.focus({ preventScroll: true });
      updateNearest();
    },
    notifyStoryEgg: function () {
      balconyEggSeen = true;
      updateTabs();
    }
  };
})();
