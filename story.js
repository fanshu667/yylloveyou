/* =========================================================
   场景互动：卧室聊天 / 玩偶 / 拍立得 / 客厅美食相册 / 阳台彩蛋
   ========================================================= */

(() => {
  "use strict";

  const layer = document.getElementById("storyLayer");
  if (!layer) return;
  const view = document.getElementById("storyView");
  const closeBtn = document.getElementById("storyClose");
  let isOpen = false;
  let currentKind = null;
  let chatAbort = 0;
  let fireRaf = 0;
  let fireTimer = 0;
  let fireResize = null;
  let foodIndex = 0;
  let photoIndex = 0;
  let photoSet = null;

  const POLAROIDS = [
    {
      image: "story/polaroid-1.jpg",
      kicker: "A POLAROID OF US",
      title: "这张拍立得",
      copy: "这张不是我们的第一张，却是我很喜欢的一张。照片很小，但我把它放在离心最近的口袋里。"
    },
    {
      image: "story/polaroid-2.jpg",
      kicker: "ON THE DRESSER",
      title: "放在梳妆台上",
      copy: "每天早上化妆、晚上卸妆，都能看见我们。日子就这样被一张照片照得亮亮的。"
    },
    {
      image: "story/polaroid-3.jpg",
      kicker: "ONE DAY, A WHOLE WALL",
      title: "以后拍满一整墙",
      copy: "等以后有更多合照，就把它们一张一张贴满墙。每一张都写着：今天也很喜欢你。"
    }
  ];

  const PLUSH = [
    {
      image: "story/plush-1.jpg",
      kicker: "THE SOFT ONE",
      title: "像你的那只",
      copy: "你说它安静又爱黏人。放在床上，就像你在我身边，软软地占着一小块位置。"
    },
    {
      image: "story/plush-2.jpg",
      kicker: "UCHIHA SASUKE",
      title: "宇智波佐助",
      copy: "这只佐助负责在我不在的时候替我抱你。看起来凶凶的，其实最会撒娇。"
    },
    {
      image: "story/plush-3.jpg",
      kicker: "THE BUNNY",
      title: "最爱抱的兔子",
      copy: "你说最喜欢抱这只软软的兔子。那就让它替我陪着你，等我回来再亲自抱。"
    }
  ];

  const FIREWORKS = [
    {
      image: "story/firework-1.jpg",
      kicker: "FIREWORK · I",
      title: "第一簇烟花",
      copy: "你拍下的第一簇烟花。光落下来的时候，我刚好在想你。"
    },
    {
      image: "story/firework-2.jpg",
      kicker: "FIREWORK · II",
      title: "树梢上的金色",
      copy: "金色的烟花从树梢落下来，像把整个冬天都点亮了。"
    },
    {
      image: "story/firework-3.jpg",
      kicker: "FIREWORK · III",
      title: "城市上空的烟花",
      copy: "城市很远，烟花很近。你在我旁边，刚刚好。"
    },
    {
      image: "story/firework-4.jpg",
      kicker: "FIREWORK · IV",
      title: "最后一朵大的",
      copy: "最后一朵最大的烟花，留给今晚，也留给以后的每一年。"
    }
  ];

  const FOOD = [
    ["草莓蛋糕", "想和你一起吃的草莓蛋糕。奶油甜，草莓酸，刚刚好。"],
    ["你挑的蛋挞", "路过面包店时你挑的蛋挞。你说这个最香，我就记住了。"],
    ["抹茶和奶茶", "抹茶给你，奶茶给我。两杯放在一起，像我们并排坐着。"],
    ["草莓奶油", "第一口先递给你。你笑起来的时候，比奶油还甜。"],
    ["寿司", "突然想吃的寿司。和你一起，连便利店都像一家好餐厅。"],
    ["奶油面包", "你喜欢的奶油面包。每次路过都要带一个，已经成了习惯。"],
    ["抹茶蛋糕", "第一次一起吃的抹茶蛋糕。你说颜色像圣诞树，我说像你。"],
    ["一桌热气", "披萨、浓汤、蛋挞，一桌热气腾腾。日子大概就是这样，热热闹闹地一起吃饭。"],
    ["泡芙", "泡芙要两个人分。你吃巧克力，我吃原味，刚好。"],
    ["一份薯角", "看电影必备的薯角。最后一块总是留给你。"],
    ["奶油泡芙", "奶油泡芙的小确幸。你说这个奶油很轻，我说你笑起来很轻。"],
    ["麻糍", "软软糯糯的麻糍。你说这个像小星星，那就把星星也吃进肚子里。"],
    ["一小盒蓝莓", "一小盒蓝莓，也能开心很久。你喂我一颗，我喂你一颗。"],
    ["蓝莓芝士", "蓝莓芝士，酸酸甜甜。像我们，偶尔闹别扭，最后还是会笑。"],
    ["霸王茶姬", "霸王茶姬和水果杯，都是你爱吃的。你负责挑，我负责拎。"],
    ["巧克力小面包", "巧克力味的那一个留给你。你说我偏心，我认。"],
    ["水果杯", "要多吃一点水果。你一边说，一边把最大块的芒果挑给我。"],
    ["蛋挞", "这颗蛋挞归你。看你吃得开心，比我自己吃还满足。"]
  ];

  const CHAT = {
    opening: [
      ["her", "在忙嘛？"],
      ["him", "不忙 怎么啦？"],
      ["her-sticker", "story/stickers/01.jpg"]
    ],
    branches: {
      A: {
        label: "嘿嘿，想你啦🥺",
        reply: "我也一直在想你呀，特别想和你贴贴，喜欢你呀！",
        sticker: "story/stickers/08.jpg",
        mood: "happy",
        next: [
          { label: "那你有多喜欢我？", title: "满心是你", him: "喜欢到以后每一个圣诞节，我都只想和你一起过呀。", copy: "想念有回音，岁岁都念你。" },
          { label: "那今晚能不能多陪我一会", title: "长夜相伴", him: "当然可以呀，今晚我的时间全部归你噢。", copy: "圣诞夜晚，慢慢陪你，不着急结束。" },
          { label: "有没有给我准备圣诞小礼物", title: "暗藏惊喜", him: "有噢，是专属于你的圣诞惊喜呀。在现在房间的各个地方，你有找到嘛？", copy: "惊喜藏在话语里，慢慢等待寻找。" }
        ]
      },
      B: {
        label: "没事，就是圣诞来找你聊聊天",
        reply: "好呀，我陪着你！",
        sticker: "story/stickers/04.jpg",
        mood: "normal",
        next: [
          { label: "你今天有没有遇到好玩的事？", title: "细碎温柔", him: "最有意思的事，就是等到和你聊天了呀。", copy: "平凡小事，只要和你说，就变得很甜。" },
          { label: "你会不会觉得和我闲聊很无聊", title: "安心偏爱", him: "怎么会。和你聊天永远不会无聊，和你在一起我很开心呀。", copy: "你的碎碎念，我永远愿意倾听。" },
          { label: "以后圣诞节我们要不要线下一起过", title: "来日可期", him: "我超级期待。想面对面陪你过圣诞，但是今年的圣诞节我们一起过啦。", copy: "隔着屏幕聊天，是为了之后更好的相见。" }
        ]
      },
      C: {
        label: "猜猜我现在在干嘛",
        reply: "那我猜猜，是不是在偷偷想我？",
        sticker: "story/stickers/06.jpg",
        mood: "confused",
        next: [
          { label: "猜对啦！正在翻看我们的合照", title: "合照时光", him: "原来你在回味我们的回忆，我也好想抱抱你。", copy: "照片定格瞬间，我对你的喜欢一直在延续。" },
          { label: "差一点点，我在拆圣诞小零食", title: "共享甜份", him: "那分我一份甜好不好，圣诞就要甜甜的。", copy: "零食的甜，比不上你的万分之一。" },
          { label: "猜错咯，我在偷偷准备给你的东西", title: "双向惊喜", him: "哇，原来我们都偷偷准备着对方的惊喜。", copy: "双向奔赴的惊喜，才是圣诞节最好的礼物。" }
        ]
      }
    }
  };

  function esc(text) {
    return String(text).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function stopChatTimers() {
    chatAbort += 1;
    window.clearTimeout(chatAbort);
  }

  function scrollChat() {
    const list = view.querySelector(".chat-messages");
    if (list) list.scrollTop = list.scrollHeight;
  }

  function addChatMessage(side, text, sticker) {
    const list = view.querySelector(".chat-messages");
    if (!list) return;
    const row = document.createElement("div");
    row.className = "chat-row chat-row--" + (side === "her" ? "her" : "him");
    const bubble = document.createElement("div");
    bubble.className = "chat-bubble";
    if (sticker) {
      const img = document.createElement("img");
      img.className = "chat-sticker";
      img.src = sticker;
      img.alt = "聊天表情包";
      bubble.appendChild(img);
    } else {
      bubble.textContent = text;
    }
    row.appendChild(bubble);
    list.appendChild(row);
    scrollChat();
  }

  function addTyping() {
    const list = view.querySelector(".chat-messages");
    if (!list) return null;
    const row = document.createElement("div");
    row.className = "chat-row chat-row--him";
    row.innerHTML = '<div class="chat-bubble chat-typing"><i></i><i></i><i></i></div>';
    list.appendChild(row);
    scrollChat();
    return row;
  }

  function setChatChoices(options) {
    const holder = view.querySelector(".chat-choices");
    if (!holder) return;
    holder.innerHTML = "";
    options.forEach(function (option, index) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chat-choice";
      btn.innerHTML = "<span>" + String.fromCharCode(65 + index) + "</span>" + esc(option.label);
      btn.addEventListener("click", option.onClick);
      holder.appendChild(btn);
    });
    holder.classList.remove("is-hidden");
  }

  function renderChat() {
    view.innerHTML =
      '<div class="chat-shell">' +
        '<div class="chat-header">' +
          '<span class="chat-avatar"><img id="chatAvatar" src="story/expression-normal.jpg" alt="" /></span>' +
          '<div><h3>圣诞夜 · 和你聊天</h3><p>SCREEN LIGHT · 25 DECEMBER</p></div>' +
          '<span class="chat-status">在线</span>' +
        "</div>" +
        '<div class="chat-messages" id="chatMessages"></div>' +
        '<div class="chat-choices" id="chatChoices"></div>' +
      "</div>";

    function setMood(mood) {
      const avatar = view.querySelector("#chatAvatar");
      if (avatar) avatar.src = "story/expression-" + (mood || "normal") + ".jpg";
    }

    const list = view.querySelector(".chat-messages");
    CHAT.opening.forEach(function (item) {
      if (item[0] === "her-sticker") addChatMessage("her", "", item[1]);
      else addChatMessage(item[0], item[1]);
    });

    function showBaseChoices() {
      setChatChoices([
        { label: CHAT.branches.A.label, onClick: function () { chooseBranch("A"); } },
        { label: CHAT.branches.B.label, onClick: function () { chooseBranch("B"); } },
        { label: CHAT.branches.C.label, onClick: function () { chooseBranch("C"); } }
      ]);
    }

    function chooseBranch(key) {
      const branch = CHAT.branches[key];
      const holder = view.querySelector(".chat-choices");
      if (holder) holder.innerHTML = "";
      addChatMessage("her", branch.label);
      setMood(branch.mood);
      const typing = addTyping();
      const id = ++chatAbort;
      window.setTimeout(function () {
        if (id !== chatAbort || !isOpen) return;
        if (typing) typing.remove();
        addChatMessage("him", branch.reply);
        if (branch.sticker) addChatMessage("him", "", branch.sticker);
        setChatChoices(branch.next.map(function (ending, index) {
          return {
            label: ending.label,
            onClick: function () { chooseEnding(branch, ending); }
          };
        }));
      }, 620);
    }

    function chooseEnding(branch, ending) {
      const holder = view.querySelector(".chat-choices");
      if (holder) holder.innerHTML = "";
      addChatMessage("her", ending.label);
      const typing = addTyping();
      const id = ++chatAbort;
      window.setTimeout(function () {
        if (id !== chatAbort || !isOpen) return;
        if (typing) typing.remove();
        addChatMessage("him", ending.him);
        addChatMessage("him", "", "story/stickers/10.jpg");
        setMood("happy");
        const endingBox = document.createElement("div");
        endingBox.className = "chat-ending";
        endingBox.innerHTML =
          "<strong>" + esc(ending.title) + "</strong>" +
          "<p>" + esc(ending.copy) + "</p>" +
          '<div class="chat-ending__actions">' +
            '<button type="button" class="chat-small-btn" id="chatAgain">再聊一次</button>' +
            '<button type="button" class="chat-small-btn" id="chatFinish">回到房间</button>' +
          "</div>";
        holder.appendChild(endingBox);
        holder.classList.add("is-hidden");
        const again = view.querySelector("#chatAgain");
        const finish = view.querySelector("#chatFinish");
        if (again) again.addEventListener("click", renderChat);
        if (finish) finish.addEventListener("click", close);
        scrollChat();
      }, 650);
    }

    showBaseChoices();
  }

  function renderPhotoSet(kind) {
    photoSet = kind === "plush" ? PLUSH : kind === "fireworks" ? FIREWORKS : POLAROIDS;
    photoIndex = 0;
    view.innerHTML =
      (kind === "fireworks" ? '<canvas id="storyFireworks" aria-hidden="true"></canvas>' : "") +
      '<div class="photo-shell">' +
        '<div class="photo-stage"><div class="story-photo-card' + (kind === "plush" ? " is-contain" : "") + '" id="photoCard"><img id="photoImage" src="" alt="" /></div>' +
          '<div class="photo-nav"><button class="photo-btn" id="photoPrev" type="button" aria-label="上一张">←</button><button class="photo-btn" id="photoNext" type="button" aria-label="下一张">→</button></div>' +
        "</div>" +
        '<div class="photo-copy">' +
          '<p class="photo-copy__kicker" id="photoKicker"></p>' +
          '<h3 id="photoTitle"></h3>' +
          '<p id="photoCopy"></p>' +
          '<div class="photo-counter"><span id="photoNow">01</span><span id="photoTotal">/ 03</span><span class="photo-dots" id="photoDots"></span></div>' +
        "</div>" +
      "</div>";
    const prev = view.querySelector("#photoPrev");
    const next = view.querySelector("#photoNext");
    if (prev) prev.addEventListener("click", function () { photoIndex = (photoIndex - 1 + photoSet.length) % photoSet.length; updatePhoto(); });
    if (next) next.addEventListener("click", function () { photoIndex = (photoIndex + 1) % photoSet.length; updatePhoto(); });
    updatePhoto();
    if (kind === "fireworks") {
      const canvas = view.querySelector("#storyFireworks");
      if (canvas) startFireworks(canvas);
    }
  }

  function updatePhoto() {
    if (!photoSet) return;
    const item = photoSet[photoIndex];
    const img = view.querySelector("#photoImage");
    if (img) { img.src = item.image; img.alt = item.title; }
    const kicker = view.querySelector("#photoKicker");
    if (kicker) kicker.textContent = item.kicker;
    const title = view.querySelector("#photoTitle");
    if (title) title.textContent = item.title;
    const copy = view.querySelector("#photoCopy");
    if (copy) copy.textContent = item.copy;
    const now = view.querySelector("#photoNow");
    if (now) now.textContent = String(photoIndex + 1).padStart(2, "0");
    const total = view.querySelector("#photoTotal");
    if (total) total.textContent = "/ " + String(photoSet.length).padStart(2, "0");
    const dots = view.querySelector("#photoDots");
    if (dots) {
      dots.innerHTML = photoSet.map(function (_, index) {
        return '<i class="' + (index === photoIndex ? "is-active" : "") + '"></i>';
      }).join("");
    }
  }

  function renderFood() {
    foodIndex = 0;
    view.innerHTML =
      '<div class="food-scene" aria-hidden="true">' +
        '<img src="story/living-sofa.jpg" alt="" />' +
        '<span>坐在沙发上，等你翻开</span>' +
      "</div>" +
      '<div class="food-shell">' +
        '<div class="food-book" id="foodBook">' +
          '<div class="food-page food-page--left">' +
            '<div class="food-photo"><img id="foodImage" src="" alt="" /></div>' +
          "</div>" +
          '<div class="food-page food-page--right">' +
            '<span class="food-snowmark" aria-hidden="true">❄</span>' +
            '<div class="food-copy">' +
              '<div class="food-copy__top">' +
                '<span class="food-copy__page" id="foodDay"></span>' +
                '<span class="food-stamp" aria-hidden="true"><span>❄</span><b>MERRY</b><i>CHRISTMAS</i></span>' +
              "</div>" +
              '<h3 id="foodTitle"></h3>' +
              '<div class="food-divider" aria-hidden="true"><span></span><i>❄</i><span></span></div>' +
              '<p id="foodCopy"></p>' +
              '<p class="food-copy__note">想把每一顿好吃的，都和你再吃一遍。</p>' +
              '<div class="food-wish"><span>CHRISTMAS WISH</span><p>愿以后每一顿好吃的，都有你在对面。</p></div>' +
              '<span class="food-holly" aria-hidden="true"><i></i><i></i><b></b><b></b></span>' +
            "</div>" +
          "</div>" +
        "</div>" +
        '<div class="food-toolbar">' +
          '<span>OUR LITTLE FOOD ALBUM · <b id="foodNow">01</b> / 18</span>' +
          '<div class="food-toolbar__buttons">' +
            '<button class="food-turn" id="foodPrev" type="button">← 上一页</button>' +
            '<button class="food-turn" id="foodNext" type="button">下一页 →</button>' +
          "</div>" +
        "</div>" +
      "</div>";
    const prev = view.querySelector("#foodPrev");
    const next = view.querySelector("#foodNext");
    const flipTo = function (nextIndex) {
      const book = view.querySelector("#foodBook");
      if (book) {
        book.classList.remove("is-flipping");
        void book.offsetWidth;
        book.classList.add("is-flipping");
      }
      foodIndex = (nextIndex + FOOD.length) % FOOD.length;
      window.setTimeout(updateFood, 140);
    };
    if (prev) prev.addEventListener("click", function () { flipTo(foodIndex - 1); });
    if (next) next.addEventListener("click", function () { flipTo(foodIndex + 1); });
    updateFood();
  }

  function updateFood() {
    const item = FOOD[foodIndex];
    if (!item) return;
    const img = view.querySelector("#foodImage");
    if (img) { img.src = "story/food/" + String(foodIndex + 1).padStart(2, "0") + ".jpg"; img.alt = item[0]; }
    const day = view.querySelector("#foodDay");
    if (day) day.textContent = "一小口 · " + String(foodIndex + 1).padStart(2, "0") + " / 18";
    const title = view.querySelector("#foodTitle");
    if (title) title.textContent = item[0];
    const copy = view.querySelector("#foodCopy");
    if (copy) copy.textContent = item[1];
    const now = view.querySelector("#foodNow");
    if (now) now.textContent = String(foodIndex + 1).padStart(2, "0");
  }

  function stopFireworks() {
    if (fireRaf) window.cancelAnimationFrame(fireRaf);
    fireRaf = 0;
    window.clearInterval(fireTimer);
    fireTimer = 0;
    if (fireResize) {
      window.removeEventListener("resize", fireResize);
      fireResize = null;
    }
  }

  function startFireworks(canvas) {
    stopFireworks();
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let particles = [];
    let last = 0;
    let lastBurst = 0;

    function resize() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function burst(x, y) {
      const colors = ["#ffd89f", "#ff9dca", "#fff3d2", "#ffc1a1", "#c8b1ff"];
      const count = 34 + Math.floor(Math.random() * 20);
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 40 + Math.random() * 120;
        particles.push({
          x: x,
          y: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.25 + Math.random() * 0.35,
          color: colors[Math.floor(Math.random() * colors.length)],
          size: 1.2 + Math.random() * 2.4
        });
      }
    }

    function frame(now) {
      if (!isOpen || (currentKind !== "egg" && currentKind !== "fireworks")) return;
      if (!last) last = now;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, width, height);
      if (now - lastBurst > 620) {
        lastBurst = now;
        burst(width * (0.06 + Math.random() * 0.15), height * (0.18 + Math.random() * 0.40));
        burst(width * (0.79 + Math.random() * 0.15), height * (0.18 + Math.random() * 0.40));
      }
      particles = particles.filter(function (p) {
        p.life -= dt * p.decay;
        if (p.life <= 0) return false;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 70 * dt;
        p.vx *= 0.99;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 9;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        return true;
      });
      ctx.globalAlpha = 1;
      fireRaf = window.requestAnimationFrame(frame);
    }

    resize();
    burst(width * 0.14, height * 0.3);
    burst(width * 0.84, height * 0.24);
    fireRaf = window.requestAnimationFrame(frame);
    fireResize = resize;
    window.addEventListener("resize", fireResize);
  }

  function renderEgg() {
    view.innerHTML =
      '<canvas id="storyFireworks" aria-hidden="true"></canvas>' +
      '<div class="egg-shell">' +
        '<div class="egg-image"><img src="story/linmiaomiao.jpg" alt="琳喵喵彩蛋" /></div>' +
        '<div class="egg-copy">' +
          '<p class="egg-copy__kicker">BALCONY SECRET · 琳喵喵</p>' +
          '<h3>琳喵喵<em>来啦</em></h3>' +
          '<p>她说，今晚的烟花也分你一半。<br />阳台的风很轻，城市很亮，彩蛋只属于你。</p>' +
          '<span class="egg-badge"><span>✦</span> 阳台限定 · 不需要找礼物</span>' +
        "</div>" +
      "</div>";
    const canvas = view.querySelector("#storyFireworks");
    if (canvas) startFireworks(canvas);
  }

  function fitLayer() {
    const vv = window.visualViewport;
    const width = Math.round(vv ? vv.width : document.documentElement.clientWidth);
    const height = Math.round(vv ? vv.height : document.documentElement.clientHeight);
    layer.style.width = width + "px";
    layer.style.height = height + "px";
  }

  function open(kind) {
    if (isOpen) close(true);
    currentKind = kind;
    isOpen = true;
    fitLayer();
    layer.className = "story-layer story-layer--" + kind + " is-open";
    layer.setAttribute("aria-hidden", "false");
    document.body.classList.add("story-open");
    view.innerHTML = "";
    if (kind === "chat") renderChat();
    else if (kind === "plush" || kind === "polaroid" || kind === "fireworks") renderPhotoSet(kind);
    else if (kind === "food") renderFood();
    else if (kind === "egg") renderEgg();
    window.setTimeout(function () {
      if (isOpen) closeBtn.focus({ preventScroll: true });
    }, 250);
  }

  function close(silent) {
    if (!isOpen) return;
    isOpen = false;
    stopChatTimers();
    stopFireworks();
    layer.className = "story-layer";
    layer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("story-open");
    view.innerHTML = "";
    currentKind = null;
    if (!silent && window.XmasGame && typeof window.XmasGame.resumeFromStory === "function") {
      window.XmasGame.resumeFromStory();
    }
  }

  closeBtn.addEventListener("click", function () { close(); });
  window.addEventListener("resize", function () {
    if (isOpen) fitLayer();
  });
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", function () {
      if (isOpen) fitLayer();
    });
  }
  for (const el of document.querySelectorAll("[data-story-close]")) {
    el.addEventListener("click", function () { close(); });
  }

  document.addEventListener("keydown", function (event) {
    if (!isOpen) return;
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
    if (currentKind === "food" && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
      event.preventDefault();
      const button = view.querySelector(event.key === "ArrowLeft" ? "#foodPrev" : "#foodNext");
      if (button) button.click();
    }
    if ((currentKind === "plush" || currentKind === "polaroid" || currentKind === "fireworks") && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
      event.preventDefault();
      const button = view.querySelector(event.key === "ArrowLeft" ? "#photoPrev" : "#photoNext");
      if (button) button.click();
    }
  });

  window.XmasStory = {
    open: open,
    close: close,
    isOpen: function () { return isOpen; }
  };
})();
