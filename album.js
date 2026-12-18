/* =========================================================
   第三幕：一雨落的星光相册
   依赖 script.js 暴露的 window.XmasTree
   ========================================================= */

(() => {
  "use strict";

  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));
  const pad = (value) => String(value).padStart(2, "0");
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const albumScene = $("#albumScene");
  const treeScene = $("#treeScene");
  const albumBook = $("#albumBook");
  const albumPage = $("#albumPage");
  const albumCover = $("#albumCover");
  const albumCoverOpen = $("#albumCoverOpen");
  const albumClose = $("#albumClose");
  const albumPrev = $("#albumPrev");
  const albumNext = $("#albumNext");
  const albumPageNow = $("#albumPageNow");
  const albumPageTotal = $("#albumPageTotal");
  const albumControls = $("#albumControls");
  const albumGuide = $("#albumGuide");
  const albumGuideSvg = $("#albumGuideSvg");
  const albumGuidePath = $("#albumGuidePath");
  const albumGuideGlow = $("#albumGuideGlow");
  const albumGuideMaskPath = $("#albumGuideMaskPath");
  const albumGuideCaption = $("#albumGuideCaption");
  const albumGuideStars = $("#albumGuideStars");
  const albumGuideEnd = $("#albumGuideEnd");
  const transitionFlash = $("#transitionFlash");

  if (!albumScene || !albumPage || !albumCover) return;

  const ALBUM_PAGES = [
    {
      kicker: "THE BEGINNING",
      day: "STORY 00 · 表白",
      title: "故事开始的那天",
      copy: "桌上是我们爱吃的串串，电视里热热闹闹。那天我准备了很久，真正开口时却紧张得不敢看你。谢谢你，让我的喜欢有了回音。",
      quote: "那天的风很轻，心跳很响。",
      ghost: "00",
      photos: [
        {
          src: "photos/00-confession.jpg",
          alt: "桌上摆着串串和饮料，后面是亮着的电视",
          caption: "表白那天的晚饭",
          position: "50% 55%",
          rotation: -2.2
        }
      ]
    },
    {
      kicker: "THE FIRST 100 DAYS",
      day: "DAY 100 · 电影院",
      title: "第100天，电影院",
      copy: "我们一起去看了《疯狂动物城2》。灯光暗下来以后，我偷偷看了你好几次；电影讲了什么，反而没那么重要了。",
      quote: "电影会散场，我想和你一直坐在旁边。",
      ghost: "100",
      photos: [
        {
          src: "photos/01-100days.jpg",
          alt: "电影院里播放着疯狂动物城2",
          caption: "疯狂动物城 2",
          position: "50% 50%",
          rotation: -1.4,
          landscape: true
        }
      ]
    },
    {
      kicker: "A SECRET VISIT",
      day: "DAY 200 · 偷偷来见你",
      title: "第200天，偷偷来见你",
      copy: "这是我第一次来到你家附近，还是偷偷来的。没敢让你知道，只想离你近一点，再近一点。",
      quote: "想离你近一点，哪怕只是一小会儿。",
      ghost: "200",
      photos: [
        {
          src: "photos/02-200days.jpg",
          alt: "戴着兔耳发箍、抱着小兔玩偶的女孩",
          caption: "第一次偷偷来见你",
          position: "50% 28%",
          rotation: 1.8
        }
      ]
    },
    {
      kicker: "MAY 20 · SENIOR YEAR",
      day: "DAY 300 · 高考前的 520",
      title: "第300天，高考前的 520",
      copy: "5月20日，我们在学校准备高考。卷子很多，日子很紧，但一想到未来里有你，心里就亮着一颗小星星。",
      quote: "题很难，但未来有你，就值得期待。",
      ghost: "300",
      photos: [
        {
          src: "photos/03-300days.jpg",
          alt: "戴着小魔丸发箍、在教室里的女孩",
          caption: "高考前的 520",
          position: "50% 28%",
          rotation: -1.7
        }
      ]
    },
    {
      kicker: "LITTLE THINGS",
      day: "DAY 400 · 小猫拼豆和你",
      title: "第400天，小猫拼豆和你",
      copy: "你手里的小猫拼豆，红头发的你，还有越来越熟悉的我们。原来喜欢一个人，就是连普通的一天也舍不得忘记。",
      quote: "普通的日子，因为是你，才闪闪发光。",
      ghost: "400",
      photos: [
        {
          src: "photos/04-400days-portrait.jpg",
          alt: "红头发的女孩的肖像",
          caption: "红头发的你",
          position: "50% 26%",
          rotation: -2.4
        },
        {
          src: "photos/04-400days-cat.jpg",
          alt: "手里拿着两个猫咪拼豆挂件",
          caption: "你做的猫咪拼豆",
          position: "50% 52%",
          rotation: 4.5
        }
      ]
    },
    {
      kicker: "HAPPY BIRTHDAY, MY LOVE",
      day: "A SPECIAL DAY · 生日",
      title: "一雨落生日啦",
      copy: "猫耳耳机、粉色小猪、比耶的你，还有那只一脸不服气的兔兔。生日快乐，我的小姑娘。",
      quote: "愿你每一岁，都奔走在自己的热爱里。",
      ghost: "♥",
      photos: [
        {
          src: "photos/05-birthday-selfie.jpg",
          alt: "戴着猫耳耳机、比着耶的女孩",
          caption: "猫耳和比耶",
          position: "50% 28%",
          rotation: 1.7
        },
        {
          src: "photos/05-birthday-bunny.jpg",
          alt: "桌面上有一只白色兔子玩偶",
          caption: "不服气的小兔叽",
          position: "50% 36%",
          rotation: -4
        }
      ]
    },
    {
      final: true,
      kicker: "DAY 520 · MERRY CHRISTMAS",
      title: "第二个圣诞节，还是想和你一起过。",
      text: "今天是我们在一起的第520天啦，也是我们的第二个圣诞节。",
      date: "2026.12.26",
      note: "谢谢你愿意和我一起走。<br />往后的每一页，都想和你一起写。",
      signature: "— 爱你的老公 —"
    }
  ];

  const ALL_PHOTOS = [];
  for (const page of ALBUM_PAGES) {
    if (!page.photos) continue;
    for (const photo of page.photos) ALL_PHOTOS.push(photo);
  }

  const TOTAL = ALBUM_PAGES.length;
  let isAlbumOpen = false;
  let coverOpened = false;
  let currentIndex = 0;
  let isTurning = false;
  let savedTreeAngle = null;
  let entryButton = null;
  let guideState = null;
  let guideVisible = false;

  const timers = Object.create(null);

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

  function preloadPhotos() {
    for (const photo of ALL_PHOTOS) {
      const image = new Image();
      image.src = photo.src;
    }
  }

  function photoCard(photo, variant) {
    const classes = ["photo-card"];
    if (photo.landscape && variant === "solo") {
      classes.push("photo-card--landscape");
    } else {
      classes.push("photo-card--" + variant);
      if (photo.landscape) classes.push("photo-card--landscape");
    }
    return '<figure class="' + classes.join(" ") + '" style="--rotation:' + (photo.rotation || -2) + 'deg">' +
      '<span class="photo-card__tape" aria-hidden="true"></span>' +
      '<img src="' + photo.src + '" alt="' + photo.alt + '" loading="eager" decoding="async" style="object-position:' + (photo.position || "50% 50%") + '" draggable="false" />' +
      '<figcaption class="photo-card__caption">' + photo.caption + '</figcaption>' +
      '<span class="photo-card__spark" aria-hidden="true">✦</span>' +
      '</figure>';
  }

  function finalPageMarkup(page) {
    const strip = ALL_PHOTOS.map(function (photo) {
      return '<img class="album-final__thumb" src="' + photo.src + '" alt="" loading="eager" decoding="async" />';
    }).join("");
    return '<span class="album-page__ghost" aria-hidden="true">520</span>' +
      '<p class="album-final__eyebrow">' + page.kicker + '</p>' +
      '<div class="album-final__number">520<small> DAYS</small></div>' +
      '<h3 class="album-final__title">' + page.title + '</h3>' +
      '<p class="album-final__text">' + page.text + '<br /><span class="album-final__date">' + page.date + '</span></p>' +
      '<p class="album-final__note">' + page.note + '</p>' +
      '<div class="album-final__strip" aria-hidden="true">' + strip + '</div>' +
      '<p class="album-final__signature">' + page.signature + '</p>' +
      '<button class="album-return" id="albumReturn" type="button">回到圣诞树</button>';
  }

  function fitPhotoCard(card, maxWidth, maxHeight, centered) {
    if (!card) return;
    const img = card.querySelector("img");
    if (!img) return;
    const apply = function () {
      if (!img.naturalWidth || !img.naturalHeight) return;
      const ratio = img.naturalWidth / img.naturalHeight;
      const style = getComputedStyle(card);
      const padX = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
      const padY = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
      const width = Math.min(maxWidth, maxHeight * ratio);
      const height = width / ratio;
      card.style.width = (width + padX) + "px";
      card.style.height = (height + padY) + "px";
      img.style.width = width + "px";
      img.style.height = height + "px";
      img.style.aspectRatio = String(ratio);
      if (centered) {
        card.style.left = "50%";
        card.style.top = "50%";
        card.style.right = "auto";
        card.style.bottom = "auto";
        card.style.transform = "translate(-50%, -50%) rotate(var(--rotation, -2deg))";
      }
    };
    if (img.complete && img.naturalWidth) apply();
    else img.addEventListener("load", apply, { once: true });
  }

  function fitPhotoCards() {
    const stage = $(".album-page__photos", albumPage);
    if (!stage) return;
    const cards = $$(".photo-card", stage);
    if (!cards.length) return;
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (cards.length === 1) {
      fitPhotoCard(cards[0], width * 0.80, height * 0.70, true);
      return;
    }
    for (const card of cards) {
      if (card.classList.contains("photo-card--secondary")) {
        fitPhotoCard(card, width * 0.36, height * 0.38, false);
      } else {
        fitPhotoCard(card, width * 0.72, height * 0.68, false);
      }
    }
  }

  function renderPage(index) {
    const page = ALBUM_PAGES[index];
    if (!page) return;

    if (page.final) {
      albumPage.className = "album-page album-page--final";
      albumPage.setAttribute("aria-label", "相册最后一页");
      albumPage.innerHTML = finalPageMarkup(page);
      const returnButton = $("#albumReturn", albumPage);
      if (returnButton) returnButton.addEventListener("click", closeAlbum);
      return;
    }

    const photos = page.photos.map(function (photo, photoIndex) {
      const variant = page.photos.length === 1 ? "solo" : photoIndex === 0 ? "primary" : "secondary";
      return photoCard(photo, variant);
    }).join("");

    albumPage.className = "album-page";
    albumPage.setAttribute("aria-label", page.title);
    albumPage.innerHTML =
      '<span class="album-page__ghost" aria-hidden="true">' + page.ghost + '</span>' +
      '<div class="album-page__photos">' + photos + '</div>' +
      '<div class="album-page__story">' +
        '<span class="album-page__eyebrow">' + page.kicker + '</span>' +
        '<span class="album-page__day">' + page.day + '</span>' +
        '<h3 class="album-page__title">' + page.title + '</h3>' +
        '<p class="album-page__copy">' + page.copy + '</p>' +
        '<p class="album-page__quote">' + page.quote + '</p>' +
      '</div>' +
      '<div class="album-page__footer">' +
        '<span>FOR 一雨落 · A LITTLE MEMORY</span>' +
        '<span>PAGE ' + pad(index + 1) + '</span>' +
      '</div>';
    window.requestAnimationFrame(fitPhotoCards);
  }

  function updateProgress() {
    albumPageTotal.textContent = pad(TOTAL);
    albumPageNow.textContent = coverOpened ? pad(currentIndex + 1) : "封面";
    albumPrev.disabled = !coverOpened || currentIndex <= 0 || isTurning;
    albumNext.disabled = !coverOpened || currentIndex >= TOTAL - 1 || isTurning;
  }

  function flashAlbum() {
    if (!transitionFlash) return;
    transitionFlash.classList.remove("is-flashing");
    void transitionFlash.offsetWidth;
    transitionFlash.classList.add("is-flashing");
    later("flash", function () {
      transitionFlash.classList.remove("is-flashing");
    }, 1400);
  }

  function openAlbum(trigger) {
    if (isAlbumOpen) return;
    if (!treeScene.classList.contains("is-active")) return;

    clearTimers();
    removeTurnSheet();
    isAlbumOpen = true;
    coverOpened = false;
    isTurning = false;
    currentIndex = 0;
    entryButton = trigger || null;
    savedTreeAngle = window.XmasTree ? window.XmasTree.getAngle() : null;

    document.body.classList.add("album-open");
    treeScene.setAttribute("inert", "");
    albumCover.style.transition = "none";
    albumCover.classList.remove("is-open");
    albumCover.removeAttribute("aria-hidden");
    void albumCover.offsetWidth;
    albumCover.style.transition = "";
    albumPage.classList.remove("is-incoming");
    renderPage(0);
    albumPageNow.textContent = "封面";
    albumPageTotal.textContent = pad(TOTAL);
    updateProgress();
    albumScene.classList.add("is-active", "is-cover");
    albumScene.classList.remove("is-reading");
    albumScene.setAttribute("aria-hidden", "false");

    treeScene.classList.add("is-behind");
    flashAlbum();

    later("treeStop", function () {
      treeScene.classList.remove("is-active");
      treeScene.setAttribute("aria-hidden", "true");
      if (window.XmasTree) window.XmasTree.stop();
    }, 950);

    later("coverGuide", function () {
      if (!isAlbumOpen || coverOpened) return;
      const coverRect = albumCover.getBoundingClientRect();
      showAlbumGuide(null, albumCoverOpen, {
        caption: "",
        persist: true,
        bow: 58,
        startPoint: {
          x: coverRect.left + 58,
          y: coverRect.top + 168
        }
      });
    }, 1250);

    later("focus", function () {
      if (isAlbumOpen && !coverOpened) albumCoverOpen.focus({ preventScroll: true });
    }, 900);
  }

  function openCover() {
    if (!isAlbumOpen || coverOpened) return;
    coverOpened = true;
    hideAlbumGuide();
    albumCover.classList.add("is-open");
    albumCover.setAttribute("aria-hidden", "true");
    albumScene.classList.remove("is-cover");
    albumScene.classList.add("is-reading");
    updateProgress();

    later("cover", function () {
      if (!isAlbumOpen) return;
      albumNext.focus({ preventScroll: true });
      showPageGuide();
    }, 1150);
  }

  function removeTurnSheet() {
    const sheets = $$(".album-turn-sheet", albumBook);
    for (const sheet of sheets) sheet.remove();
    albumPage.classList.remove("is-incoming");
  }

  function turnPage(direction) {
    if (!isAlbumOpen || !coverOpened || isTurning) return;
    const target = currentIndex + direction;
    if (target < 0 || target >= TOTAL) return;

    isTurning = true;
    if (timers.pageGuide) {
      clearTimeout(timers.pageGuide);
      delete timers.pageGuide;
    }
    hideAlbumGuide();
    updateProgress();
    removeTurnSheet();

    const sheet = document.createElement("div");
    sheet.className = "album-turn-sheet";
    sheet.setAttribute("aria-hidden", "true");
    const clone = albumPage.cloneNode(true);
    clone.removeAttribute("id");
    for (const node of $$("[id]", clone)) node.removeAttribute("id");
    sheet.appendChild(clone);
    albumBook.appendChild(sheet);

    currentIndex = target;
    renderPage(target);
    albumPage.classList.add("is-incoming");

    requestAnimationFrame(function () {
      sheet.classList.add(direction > 0 ? "is-turning-next" : "is-turning-prev");
    });

    later("turn", function () {
      sheet.remove();
      albumPage.classList.remove("is-incoming");
      isTurning = false;
      updateProgress();
      if (!isAlbumOpen) return;
      if (ALBUM_PAGES[currentIndex].final) {
        const returnButton = $("#albumReturn", albumPage);
        if (returnButton) returnButton.focus({ preventScroll: true });
      }
      later("pageGuide", showPageGuide, 420);
    }, 980);
  }

  function showPageGuide() {
    if (!isAlbumOpen || !coverOpened || isTurning) return;
    const page = ALBUM_PAGES[currentIndex];
    if (page.final) {
      hideAlbumGuide();
      return;
    }

    const footer = $(".album-page__footer", albumPage);
    if (!footer) return;
    showAlbumGuide(footer, albumNext, {
      caption: currentIndex === 0 ? "沿着星光，翻到下一页" : "",
      duration: currentIndex === 0 ? 4300 : 2400,
      bow: 35
    });
  }

  function closeAlbum() {
    if (!isAlbumOpen) return;
    isAlbumOpen = false;
    clearTimers();
    hideAlbumGuide();
    removeTurnSheet();

    document.body.classList.remove("album-open");
    albumScene.classList.remove("is-active", "is-reading", "is-cover");
    albumScene.setAttribute("aria-hidden", "true");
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
      : document.getElementById("memoryStarTop");

    later("focus", function () {
      if (!isAlbumOpen && target) target.focus({ preventScroll: true });
    }, 700);

    later("reset", function () {
      if (isAlbumOpen) return;
      albumCover.classList.remove("is-open");
      albumCover.removeAttribute("aria-hidden");
      albumPage.innerHTML = "";
      albumPage.className = "album-page";
      coverOpened = false;
      currentIndex = 0;
      updateProgress();
    }, 1300);
  }

  /* ---------- 相册内的粉色引导线 ---------- */

  function showAlbumGuide(fromEl, toEl, options) {
    if (!toEl || !isAlbumOpen) return;
    const config = options || {};
    if (!fromEl && !config.startPoint) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const fromRect = fromEl ? fromEl.getBoundingClientRect() : null;
    const toRect = toEl.getBoundingClientRect();

    if ((!fromRect || !fromRect.width) && !config.startPoint) return;
    if (!toRect.width) return;

    const targetBelow = fromRect ? toRect.top > fromRect.top + 8 : true;
    let startX;
    let startY;
    let endX = toRect.left + toRect.width * 0.5;
    let endY = targetBelow ? toRect.top - 9 : toRect.bottom + 9;

    if (config.startPoint) {
      startX = config.startPoint.x;
      startY = config.startPoint.y;
    } else {
      startX = fromRect.left + fromRect.width * 0.55;
      startY = targetBelow ? fromRect.bottom + 5 : fromRect.top - 5;
    }

    startX = clamp(startX, 18, w - 18);
    startY = clamp(startY, 18, h - 18);
    endX = clamp(endX, 20, w - 20);
    endY = clamp(endY, 20, h - 20);

    const dx = endX - startX;
    const dy = endY - startY;
    const distance = Math.max(1, Math.hypot(dx, dy));
    const bow = config.bow || (distance > 240 ? 50 : 26);
    const nx = -dy / distance;
    const ny = dx / distance;
    const c1x = startX + dx * 0.26 + nx * bow;
    const c1y = startY + dy * 0.26 + ny * bow;
    const c2x = startX + dx * 0.72 + nx * bow * 0.72;
    const c2y = startY + dy * 0.72 + ny * bow * 0.72;
    const d = "M " + startX.toFixed(1) + " " + startY.toFixed(1) +
      " C " + c1x.toFixed(1) + " " + c1y.toFixed(1) +
      " " + c2x.toFixed(1) + " " + c2y.toFixed(1) +
      " " + endX.toFixed(1) + " " + endY.toFixed(1);

    albumGuideSvg.setAttribute("viewBox", "0 0 " + w + " " + h);
    for (const path of [albumGuidePath, albumGuideGlow, albumGuideMaskPath]) {
      path.setAttribute("d", d);
    }
    albumGuideEnd.style.left = endX.toFixed(1) + "px";
    albumGuideEnd.style.top = endY.toFixed(1) + "px";

    const hasCaption = Boolean(config.caption);
    albumGuideCaption.style.display = hasCaption ? "block" : "none";
    albumGuideCaption.textContent = config.caption || "";
    if (hasCaption) {
      const capLeft = clamp(Math.min(startX, endX) - 100, 18, w - 235);
      const capTop = clamp(Math.max(startY, endY) - 44, 84, h - 70);
      albumGuideCaption.style.left = capLeft.toFixed(1) + "px";
      albumGuideCaption.style.top = capTop.toFixed(1) + "px";
    }

    albumGuideStars.innerHTML = "";
    const length = albumGuidePath.getTotalLength();
    const starCount = Math.round(clamp(length / 52, 4, 12));
    const colors = ["#ff9fd3", "#ffc4e5", "#ffe4b5", "#ffd2e9"];
    for (let i = 0; i < starCount; i++) {
      const ratio = (i + 0.5) / starCount;
      const point = albumGuidePath.getPointAtLength(ratio * length);
      const star = document.createElement("span");
      star.className = "album-guide__star";
      star.textContent = i % 4 === 0 ? "✧" : "✦";
      star.style.left = point.x.toFixed(1) + "px";
      star.style.top = point.y.toFixed(1) + "px";
      star.style.setProperty("--size", (4.5 + (i % 4) * 1.3).toFixed(1) + "px");
      star.style.setProperty("--star-color", colors[i % colors.length]);
      star.style.setProperty("--appear-delay", (0.35 + ratio * 0.8).toFixed(2) + "s");
      star.style.setProperty("--twinkle", (2.2 + (i % 5) * 0.32).toFixed(2) + "s");
      albumGuideStars.appendChild(star);
    }

    albumGuideMaskPath.style.transition = "none";
    albumGuideMaskPath.style.strokeDashoffset = "1";
    albumGuideMaskPath.getBoundingClientRect();
    albumGuide.classList.add("is-visible");
    guideVisible = true;
    guideState = {
      fromEl: fromEl,
      toEl: toEl,
      caption: config.caption || "",
      duration: config.duration || 0,
      persist: Boolean(config.persist),
      bow: config.bow || bow
    };

    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        if (!guideVisible) return;
        albumGuideMaskPath.style.transition = "stroke-dashoffset 1.35s cubic-bezier(0.33, 0.65, 0.24, 1)";
        albumGuideMaskPath.style.strokeDashoffset = "0";
      });
    });

    if (!config.persist && config.duration) {
      later("guideHide", function () {
        hideAlbumGuide();
      }, config.duration + 900);
    }
  }

  function hideAlbumGuide() {
    guideVisible = false;
    if (timers.guideHide) {
      clearTimeout(timers.guideHide);
      delete timers.guideHide;
    }
    albumGuide.classList.remove("is-visible");
  }

  function preventTreeDrag(event) {
    event.stopPropagation();
  }

  function setupEvents() {
    for (const button of $$("[data-open-album]")) {
      button.addEventListener("pointerdown", preventTreeDrag);
      button.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        openAlbum(button);
      });
    }

    albumCoverOpen.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      openCover();
    });

    albumCover.addEventListener("click", function (event) {
      if (event.target.closest("button")) return;
      openCover();
    });

    albumClose.addEventListener("click", closeAlbum);
    albumPrev.addEventListener("click", function () {
      turnPage(-1);
    });
    albumNext.addEventListener("click", function () {
      turnPage(1);
    });

    document.addEventListener("keydown", function (event) {
      if (!isAlbumOpen) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeAlbum();
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        if (!coverOpened) openCover();
        else turnPage(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        if (coverOpened) turnPage(-1);
      }
    });

    let swipeStart = null;
    albumScene.addEventListener("touchstart", function (event) {
      if (!coverOpened || event.touches.length !== 1) return;
      if (event.target.closest("button")) return;
      swipeStart = {
        x: event.touches[0].clientX,
        y: event.touches[0].clientY,
        time: performance.now()
      };
    }, { passive: true });

    albumScene.addEventListener("touchend", function (event) {
      if (!swipeStart || !coverOpened) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - swipeStart.x;
      const dy = touch.clientY - swipeStart.y;
      const elapsed = performance.now() - swipeStart.time;
      swipeStart = null;
      if (elapsed > 900 || Math.abs(dy) > 80) return;
      if (dx < -52) turnPage(1);
      else if (dx > 52) turnPage(-1);
    }, { passive: true });

    window.addEventListener("resize", function () {
      if (isAlbumOpen && guideVisible) hideAlbumGuide();
      if (isAlbumOpen) window.requestAnimationFrame(fitPhotoCards);
    });
  }

  function init() {
    albumPageTotal.textContent = pad(TOTAL);
    preloadPhotos();
    setupEvents();
    updateProgress();
  }

  init();
})();