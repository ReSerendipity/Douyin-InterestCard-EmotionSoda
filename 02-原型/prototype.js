(function () {
  "use strict";

  var MOODS = [
    {
      id: "sun", unit: "晴", flavor: "橘子汽水", title: "晴 · 橘子汽水", line: "把开心装进气泡里",
      desc: "明亮的橘子甜香先冲上来，气泡在舌尖轻轻炸开，像傍晚六点还舍不得落下的太阳。",
      color: "#FFB84D", deep: "#FF8A3D", img: "assets/bottle-sun.png", base: "橘子日落",
      quote: "把今天的好心情，记得留一口到明天。"
    },
    {
      id: "soft", unit: "软", flavor: "海盐苏打", title: "软 · 海盐苏打", line: "允许自己慢半拍",
      desc: "细腻的咸味托住疲惫，气泡又轻又慢，像海浪退下去以后，脚背上留下的一点凉。",
      color: "#8ED8FF", deep: "#4EAEE0", img: "assets/bottle-soft.png", base: "海盐气泡",
      quote: "慢一点也没关系，汽水又不会跑。"
    },
    {
      id: "damp", unit: "潮", flavor: "雨夜梅子", title: "潮 · 雨夜梅子", line: "阴天也有它的味道",
      desc: "酸酸甜甜的梅子在舌尖化开，带着一点雨夜的潮湿和安静，适合把心事泡软。",
      color: "#C7A3FF", deep: "#8C5BD9", img: "assets/bottle-plum.png", base: "梅子电台",
      quote: "雨会停的，梅子也会慢慢变甜。"
    },
    {
      id: "spark", unit: "燃", flavor: "姜汁可乐", title: "燃 · 姜汁可乐", line: "把劲儿攒回来",
      desc: "姜的辛辣和可乐的甜撞在一起，咕嘟咕嘟冒着泡，像给自己重新点了一把火。",
      color: "#FF8A66", deep: "#E0472F", img: "assets/bottle-cola.png", base: "姜汁烟花",
      quote: "先把这口气喝下去，再接着往前冲。"
    }
  ];

  var INGREDIENTS = [
    { id: "breeze", word: "晚风", note: "把烦恼吹散一点", scent: "清爽的风感" },
    { id: "moon", word: "月光", note: "给心事镀一层银边", scent: "淡淡的清甜" },
    { id: "purr", word: "猫呼噜", note: "低频的柔软陪伴", scent: "暖烘烘的奶香" },
    { id: "rain", word: "雨声", note: "世界忽然安静下来", scent: "微凉的安静" },
    { id: "song", word: "单曲循环", note: "耳机里的小宇宙", scent: "熟悉的旋律感" },
    { id: "chestnut", word: "糖炒栗子", note: "街角的甜暖香气", scent: "焦糖坚果香" },
    { id: "wave", word: "海浪", note: "深呼吸的节拍", scent: "海风的咸味" },
    { id: "bread", word: "热面包", note: "生活还有热乎气", scent: "刚出炉的麦香" },
    { id: "snow", word: "初雪", note: "世界忽然变干净", scent: "清冽的雪气" },
    { id: "scarf", word: "围巾", note: "把冷风挡在外面", scent: "毛茸茸的暖意" },
    { id: "cocoa", word: "热可可", note: "手心先暖起来", scent: "浓郁的可可甜" },
    { id: "fireplace", word: "壁炉", note: "听木头轻轻响", scent: "松木的暖烟香" }
  ];

  var WINTER_IDS = ["snow", "scarf", "cocoa", "fireplace"];

  var WHEN_LIST = [
    "今晚 22:00 之前", "回家的路上", "周五下班后", "下一场雨来的时候",
    "睡前半小时", "明天早起的十分钟"
  ];

  var WALL_PRESETS = [
    { id: "w1", moodId: "damp", ingIds: ["rain", "chestnut"], time: "11 分钟前" },
    { id: "w2", moodId: "sun", ingIds: ["breeze", "moon"], time: "26 分钟前" },
    { id: "w3", moodId: "soft", ingIds: ["wave", "bread"], time: "42 分钟前" },
    { id: "w4", moodId: "spark", ingIds: ["song", "chestnut"], time: "1 小时前" },
    { id: "w5", moodId: "sun", ingIds: ["scarf", "cocoa"], time: "1 小时前" },
    { id: "w6", moodId: "damp", ingIds: ["rain", "moon", "song"], time: "2 小时前" },
    { id: "w7", moodId: "soft", ingIds: ["snow", "scarf", "cocoa"], time: "2 小时前" },
    { id: "w8", moodId: "spark", ingIds: ["fireplace", "cocoa", "snow"], time: "3 小时前" }
  ];

  var STORAGE_KEY = "emotion_soda_shop_v2";

  function $(id) { return document.getElementById(id); }

  /* ---------------- pure helpers (same as src/constants/soda.ts) ---------------- */
  function pad2(v) { return v < 10 ? "0" + v : String(v); }
  function formatDateKey(date) {
    return date.getFullYear() + pad2(date.getMonth() + 1) + pad2(date.getDate());
  }
  function formatDateLabel(date) {
    return date.getFullYear() + "." + pad2(date.getMonth() + 1) + "." + pad2(date.getDate());
  }
  function buildSerialCode(date, serial) {
    return "NO." + formatDateKey(date) + "-" + serial;
  }

  function isMoodId(value) {
    return value === "sun" || value === "soft" || value === "damp" || value === "spark";
  }

  function findMood(id) {
    for (var i = 0; i < MOODS.length; i++) if (MOODS[i].id === id) return MOODS[i];
    return MOODS[0];
  }

  function findIngredient(id) {
    for (var i = 0; i < INGREDIENTS.length; i++) if (INGREDIENTS[i].id === id) return INGREDIENTS[i];
    return INGREDIENTS[0];
  }

  function normalizeIngredientIds(raw) {
    var result = [];
    for (var i = 0; i < raw.length; i++) {
      var id = raw[i];
      if (result.length >= 3) break;
      if (result.indexOf(id) >= 0) continue;
      var ok = false;
      for (var j = 0; j < INGREDIENTS.length; j++) if (INGREDIENTS[j].id === id) ok = true;
      if (ok) result.push(id);
    }
    return result;
  }

  function isWinterIngredient(id) {
    return WINTER_IDS.indexOf(id) >= 0;
  }

  function isWinterLimitedRecipe(ingIds) {
    var valid = normalizeIngredientIds(ingIds);
    if (valid.length !== 3) return false;
    for (var i = 0; i < valid.length; i++) if (!isWinterIngredient(valid[i])) return false;
    return true;
  }

  function hashString(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function buildSodaResult(moodId, ingIds, now) {
    now = now || new Date();
    var mood = findMood(moodId);
    var validIds = normalizeIngredientIds(ingIds);
    var picked = validIds.map(findIngredient);
    var a = picked[0] || INGREDIENTS[0];
    var b = picked[1] || INGREDIENTS[1];
    var c = picked[2] || null;

    var sortedIds = validIds.slice().sort().join(",");
    var seed = hashString(mood.id + "|" + sortedIds);
    var sweetness = 62 + (seed % 34);
    var fizz = 55 + ((seed >>> 3) % 40);
    var when = WHEN_LIST[(seed >>> 6) % WHEN_LIST.length];
    var serial = 100 + (seed % 900);
    var limited = isWinterLimitedRecipe(validIds);
    var edition = limited ? "winter" : "daily";
    var editionLabel = limited ? "冬日限定" : "今日限定";

    var nameLine1 = a.word + "与" + b.word;
    var nameLine2 = "的" + mood.base;
    var tasting = "入口是「" + a.word + "」带来的" + a.scent + "，中段慢慢浮起「" + b.word + "」的" + b.scent + "，最后落在「" + mood.line + "」的余味里。";
    if (c) tasting += "尾调还藏着一点「" + c.word + "」的" + c.scent + "，等你不经意的时候才冒出来。";

    return {
      name: nameLine1 + nameLine2,
      nameLine1: nameLine1,
      nameLine2: nameLine2,
      serial: serial,
      serialCode: buildSerialCode(now, serial),
      dateKey: formatDateKey(now),
      dateLabel: formatDateLabel(now),
      edition: edition,
      editionLabel: editionLabel,
      sweetness: sweetness,
      fizz: fizz,
      when: when,
      tasting: tasting,
      quote: "「" + mood.quote + "」",
      chips: [mood.flavor].concat(picked.map(function (item) { return item.word; })),
      mood: mood,
      ingredientIds: validIds,
      ingredientWords: picked.map(function (item) { return item.word; })
    };
  }

  function buildShareText(result) {
    return [
      "我在「情绪汽水铺」酿了一瓶《" + result.name + "》" + (result.edition === "winter" ? "（冬日限定）" : "") + "：",
      result.chips.join(" + "),
      "回甘指数 " + result.sweetness + " · 气泡浓度 " + result.fizz + "%",
      result.quote,
      result.serialCode + " · " + result.dateLabel + " · " + result.editionLabel,
      "把心情酿成汽水，来酿一瓶只属于今天心情的汽水。",
      "#情绪汽水铺 #把心情酿成汽水"
    ].join("\n");
  }

  function pickRandomRecipe(exclude) {
    var excludeKey = exclude ? exclude.moodId + "|" + exclude.ingIds.slice().sort().join(",") : "";
    for (var attempt = 0; attempt < 8; attempt++) {
      var mood = MOODS[Math.floor(Math.random() * MOODS.length)];
      var pool = INGREDIENTS.map(function (item) { return item.id; });
      for (var i = pool.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = pool[i];
        pool[i] = pool[j];
        pool[j] = tmp;
      }
      var count = Math.random() < 0.5 ? 2 : 3;
      var ingIds = pool.slice(0, count);
      var key = mood.id + "|" + ingIds.slice().sort().join(",");
      if (key !== excludeKey) return { moodId: mood.id, ingIds: ingIds };
    }
    return { moodId: "sun", ingIds: ["breeze", "moon"] };
  }

  function createEmptyArchive(now) {
    now = now || new Date();
    return { brews: 0, todayKey: formatDateKey(now), todayCount: 0, atlas: [], limitedAtlas: [], mine: [] };
  }

  function normalizeArchive(raw, now) {
    now = now || new Date();
    var empty = createEmptyArchive(now);
    if (typeof raw !== "string" || !raw) return empty;
    try {
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return empty;
      var brews = typeof parsed.brews === "number" && parsed.brews >= 0 ? Math.floor(parsed.brews) : 0;
      var sameDay = parsed.todayKey === formatDateKey(now);
      var todayCount = sameDay && typeof parsed.todayCount === "number" && parsed.todayCount >= 0 ? Math.floor(parsed.todayCount) : 0;
      var atlas = [];
      if (Array.isArray(parsed.atlas)) {
        parsed.atlas.forEach(function (item) {
          if (typeof item === "string" && isMoodId(item) && atlas.indexOf(item) < 0) atlas.push(item);
        });
      }
      var limitedAtlas = [];
      if (Array.isArray(parsed.limitedAtlas)) {
        parsed.limitedAtlas.forEach(function (item) {
          if (typeof item === "string" && isMoodId(item) && limitedAtlas.indexOf(item) < 0) limitedAtlas.push(item);
        });
      }
      var mine = [];
      if (Array.isArray(parsed.mine)) {
        parsed.mine.forEach(function (item) {
          if (mine.length >= 12 || !item || typeof item !== "object") return;
          if (typeof item.moodId !== "string" || !isMoodId(item.moodId) || !Array.isArray(item.ingIds) || typeof item.ts !== "number") return;
          var ingIds = normalizeIngredientIds(item.ingIds.filter(function (id) { return typeof id === "string"; }));
          if (ingIds.length >= 2) mine.push({ moodId: item.moodId, ingIds: ingIds, ts: item.ts });
        });
      }
      return { brews: brews, todayKey: formatDateKey(now), todayCount: todayCount, atlas: atlas, limitedAtlas: limitedAtlas, mine: mine };
    } catch (e) {
      return empty;
    }
  }

  function addBrewToArchive(archive, result, ts) {
    var now = new Date(ts);
    var todayKey = formatDateKey(now);
    var sameDay = archive.todayKey === todayKey;
    var atlas = archive.atlas.indexOf(result.mood.id) >= 0 ? archive.atlas : archive.atlas.concat([result.mood.id]);
    var limitedAtlas = archive.limitedAtlas.slice();
    if (result.edition === "winter" && limitedAtlas.indexOf(result.mood.id) < 0) limitedAtlas.push(result.mood.id);
    var record = { moodId: result.mood.id, ingIds: result.ingredientIds.slice(), ts: ts };
    return {
      brews: archive.brews + 1,
      todayKey: todayKey,
      todayCount: sameDay ? archive.todayCount + 1 : 1,
      atlas: atlas,
      limitedAtlas: limitedAtlas,
      mine: [record].concat(archive.mine).slice(0, 12)
    };
  }

  /* ---------------- storage ---------------- */
  function loadArchive() {
    try {
      return normalizeArchive(window.localStorage.getItem(STORAGE_KEY), new Date());
    } catch (e) {
      return createEmptyArchive(new Date());
    }
  }

  function saveArchive() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.archive));
    } catch (e) { /* file:// 隐私模式下忽略写入失败 */ }
  }

  function syncToday() {
    var today = formatDateKey(new Date());
    if (state.archive.todayKey !== today) {
      state.archive.todayKey = today;
      state.archive.todayCount = 0;
      saveArchive();
    }
  }

  /* ---------------- state ---------------- */
  var state = {
    cardMoodId: "sun",
    moodId: "sun",
    ingIds: [],
    phase: "form",
    shaking: false,
    result: null,
    archive: loadArchive(),
    posterOpen: false,
    wallFilter: "all"
  };

  /* ---------------- card face ---------------- */
  function buildWidgetPills() {
    var box = $("wPills");
    box.innerHTML = "";
    MOODS.forEach(function (m) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "w-pill";
      b.style.setProperty("--c", m.color);
      b.dataset.mood = m.id;
      b.innerHTML = '<span class="w-pill-dot"></span><span>' + m.unit + " " + m.flavor + "</span>";
      b.addEventListener("click", function () { selectCardMood(m.id); });
      box.appendChild(b);
    });
  }

  function selectCardMood(id) {
    state.cardMoodId = id;
    var m = findMood(id);
    var widget = $("widget");
    $("wSpecial").textContent = "今日特调 · " + m.base;
    $("wTitle").textContent = m.unit + " · " + m.flavor;
    $("wLine").textContent = m.line;
    $("wHalo").style.setProperty("--c", m.color);
    var img = $("wBottle");
    img.src = m.img;
    img.alt = m.unit + " · " + m.flavor;
    img.classList.remove("is-pop");
    void img.offsetWidth;
    img.classList.add("is-pop");
    var pills = document.querySelectorAll(".w-pill");
    for (var i = 0; i < pills.length; i++) {
      pills[i].classList.toggle("is-active", pills[i].dataset.mood === id);
    }
    widget.dataset.mood = id;
  }

  function setWidgetSize(size) {
    var w = $("widget");
    w.classList.toggle("size-s", size === "s");
    w.classList.toggle("size-m", size === "m");
    var btns = document.querySelectorAll("#sizeSeg button");
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle("is-active", btns[i].dataset.size === size);
    }
  }

  /* ---------------- landing form ---------------- */
  function buildLandingMoods() {
    var box = $("lMoods");
    box.innerHTML = "";
    MOODS.forEach(function (m) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "l-mood";
      b.style.setProperty("--c", m.color);
      b.dataset.mood = m.id;
      b.innerHTML = '<span class="dot"></span><span><strong>' + m.unit + "</strong><small>" + m.flavor + "</small></span>";
      b.addEventListener("click", function () {
        if (state.shaking) return;
        selectLandingMood(m.id);
      });
      box.appendChild(b);
    });
  }

  function buildIngredients() {
    var box = $("lIngs");
    box.innerHTML = "";
    INGREDIENTS.forEach(function (ing) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "l-ing";
      b.dataset.ing = ing.id;
      b.innerHTML =
        '<div class="l-ing-head"><strong>' + ing.word + "</strong>" +
        (isWinterIngredient(ing.id) ? '<span class="l-ing-winter">冬日</span>' : "") +
        "</div><span>" + ing.note + "</span>";
      b.addEventListener("click", function () { toggleIngredient(ing.id); });
      box.appendChild(b);
    });
  }

  function selectLandingMood(id) {
    state.moodId = id;
    var m = findMood(id);
    var moods = document.querySelectorAll(".l-mood");
    for (var i = 0; i < moods.length; i++) {
      moods[i].classList.toggle("is-active", moods[i].dataset.mood === id);
    }
    var bottle = $("lBottle");
    bottle.src = m.img;
    bottle.alt = m.unit + " · " + m.flavor;
    $("lHalo").style.setProperty("--c", m.color);
    $("lTag").textContent = m.unit + " · " + m.flavor;
    $("lBubbles").style.setProperty("--c", m.color);
  }

  function toggleIngredient(id) {
    if (state.shaking) return;
    var idx = state.ingIds.indexOf(id);
    if (idx >= 0) {
      state.ingIds.splice(idx, 1);
    } else if (state.ingIds.length < 3) {
      state.ingIds.push(id);
    } else {
      showToast("最多只能加 3 种配料哦");
      return;
    }
    renderIngredients();
  }

  function renderIngredients() {
    var ings = document.querySelectorAll(".l-ing");
    for (var i = 0; i < ings.length; i++) {
      var id = ings[i].dataset.ing;
      var active = state.ingIds.indexOf(id) >= 0;
      ings[i].classList.toggle("is-active", active);
      ings[i].classList.toggle("is-locked", !active && state.ingIds.length >= 3 && !state.shaking);
      ings[i].disabled = state.shaking;
    }
    $("lCount").textContent = "已选 " + state.ingIds.length + " / 3";
    var shakeBtn = $("lShake");
    var enough = state.ingIds.length >= 2;
    shakeBtn.disabled = !enough || state.shaking;
    if (state.shaking) {
      $("lHint").textContent = "正在摇匀，气泡马上就到…";
      return;
    }
    $("lHint").textContent = enough
      ? (state.ingIds.length === 3 ? "配料齐了，摇一摇开酿！" : "可以开酿啦，也可以再加 1 种")
      : "再选 " + (2 - state.ingIds.length) + " 种配料就能开酿啦";
  }

  function makeBubbles() {
    var box = $("lBubbles");
    box.innerHTML = "";
    var conf = [
      { x: 14, s: 8, d: 4.6, delay: 0.2 }, { x: 24, s: 5, d: 3.8, delay: 1.1 },
      { x: 33, s: 10, d: 5.2, delay: 0.7 }, { x: 45, s: 6, d: 4.1, delay: 1.8 },
      { x: 55, s: 12, d: 5.8, delay: 0.4 }, { x: 66, s: 7, d: 4.4, delay: 1.5 },
      { x: 75, s: 5, d: 3.6, delay: 2.2 }, { x: 84, s: 9, d: 5.0, delay: 0.9 }
    ];
    conf.forEach(function (c) {
      var i = document.createElement("i");
      i.style.setProperty("--x", c.x + "%");
      i.style.setProperty("--s", c.s + "px");
      i.style.setProperty("--d", c.d + "s");
      i.style.setProperty("--delay", c.delay + "s");
      box.appendChild(i);
    });
  }

  function shakeBrew() {
    if (state.ingIds.length < 2 || state.phase !== "form" || state.shaking) return;
    state.shaking = true;
    animateShake(1000, function () {
      state.shaking = false;
      finishBrew(buildSodaResult(state.moodId, state.ingIds, new Date()));
    });
  }

  function animateShake(duration, done) {
    var bottle = $("lBottle");
    var bubbles = $("lBubbles");
    bottle.classList.remove("is-shaking");
    void bottle.offsetWidth;
    bottle.classList.add("is-shaking");
    bubbles.classList.add("is-boiling");
    renderIngredients();
    window.setTimeout(function () {
      bottle.classList.remove("is-shaking");
      bubbles.classList.remove("is-boiling");
      done();
    }, duration);
  }

  function finishBrew(result) {
    var now = new Date();
    syncToday();
    var isNewAtlas = state.archive.atlas.indexOf(result.mood.id) < 0;
    var isNewLimited = result.edition === "winter" && state.archive.limitedAtlas.indexOf(result.mood.id) < 0;
    state.archive = addBrewToArchive(state.archive, result, now.getTime());
    saveArchive();
    showResult(result, isNewAtlas, isNewLimited);
  }

  function showResult(result, isNewAtlas, isNewLimited) {
    var mood = result.mood;
    state.phase = "result";
    state.result = result;
    $("rName").innerHTML = result.nameLine1 + "<br />" + result.nameLine2;
    $("rSub").textContent = mood.title;
    $("rBottle").src = mood.img;
    $("rHalo").style.setProperty("--c", mood.color);
    $("rStamp").innerHTML = result.serialCode + "<br /><span>" + result.editionLabel + "</span>";
    $("rEdition").hidden = result.edition !== "winter";

    var chips = '<span class="l-chip is-main">' + mood.flavor + "</span>";
    result.ingredientWords.forEach(function (word) { chips += '<span class="l-chip">' + word + "</span>"; });
    $("rRecipe").innerHTML = chips;

    $("rSweetVal").textContent = String(result.sweetness);
    $("rFizzVal").textContent = result.fizz + "%";
    $("rSweetBar").style.width = "0%";
    $("rFizzBar").style.width = "0%";
    $("rTasting").textContent = result.tasting;
    $("rQuote").textContent = result.quote;
    $("rWhen").textContent = "建议饮用时刻 · " + result.when;

    $("lForm").hidden = true;
    $("lResult").hidden = false;
    $("landingScroll").scrollTo({ top: 0, behavior: "auto" });
    renderStats();
    renderAtlas();
    renderWall();

    window.setTimeout(function () {
      $("rSweetBar").style.width = result.sweetness + "%";
      $("rFizzBar").style.width = result.fizz + "%";
    }, 80);

    showToast(isNewLimited
      ? "新点亮「" + mood.unit + " · 冬日限定」图鉴 · 《" + result.name + "》"
      : isNewAtlas
        ? "新点亮「" + mood.unit + " · " + mood.flavor + "」图鉴 · 《" + result.name + "》"
        : "第 " + state.archive.brews + " 瓶：《" + result.name + "》");
  }

  function resetBrew() {
    if (state.shaking) return;
    state.phase = "form";
    state.result = null;
    state.ingIds = [];
    $("lResult").hidden = true;
    $("lForm").hidden = false;
    renderIngredients();
    selectLandingMood(state.moodId);
    $("landingScroll").scrollTo({ top: 0, behavior: "auto" });
    showToast("清空啦，按此刻的心情再调一杯");
  }

  function randomBrew() {
    if (state.shaking) return;
    var pick = pickRandomRecipe({ moodId: state.moodId, ingIds: state.ingIds });
    state.phase = "form";
    state.result = null;
    state.moodId = pick.moodId;
    state.ingIds = pick.ingIds.slice();
    state.shaking = true;
    $("lResult").hidden = true;
    $("lForm").hidden = false;
    $("landingScroll").scrollTo({ top: 0, behavior: "auto" });
    selectLandingMood(pick.moodId);
    renderIngredients();
    $("lHint").textContent = "正在为你摇一瓶新口味…";
    animateShake(1000, function () {
      state.shaking = false;
      finishBrew(buildSodaResult(pick.moodId, pick.ingIds, new Date()));
    });
  }

  function openLandingFromCard() {
    if (state.shaking) return;
    var id = state.cardMoodId;
    state.moodId = id;
    state.ingIds = [];
    state.phase = "form";
    state.result = null;
    $("lResult").hidden = true;
    $("lForm").hidden = false;
    buildLandingMoods();
    selectLandingMood(id);
    renderIngredients();
    renderStats();
    renderAtlas();
    renderWall();
    var m = findMood(id);
    showToast("已带着「" + m.unit + " · " + m.flavor + "」进入落地页");
    if (window.matchMedia("(max-width: 980px)").matches) {
      $("landingPhone").scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      $("landingPhone").animate(
        [{ transform: "scale(1)" }, { transform: "scale(1.015)" }, { transform: "scale(1)" }],
        { duration: 420, easing: "ease-out" }
      );
    }
  }

  /* ---------------- stats / atlas / wall ---------------- */
  function renderStats() {
    syncToday();
    var atlasCount = state.archive.atlas.length + state.archive.limitedAtlas.length;
    $("lBrewCount").textContent = String(state.archive.brews);
    $("lTodayCount").textContent = String(state.archive.todayCount);
    $("lAtlasCount").textContent = String(atlasCount);
    $("lAtlasMeta").textContent = atlasCount + " / 8";
  }

  function atlasCardHtml(m, lit, limited) {
    return (
      '<div class="l-atlas-card' + (lit ? " is-lit" : "") + (limited ? " is-limited" : "") +
        '" data-mood="' + m.id + '" data-limited="' + (limited ? "1" : "0") + '" style="--c:' + m.color + '">' +
        (limited ? '<span class="l-atlas-seal">冬</span>' : "") +
        '<div class="l-atlas-bottle"><img src="' + m.img + '" alt="' + m.title + '" draggable="false" /></div>' +
        '<div class="l-atlas-name">' + (limited ? m.unit + " · 冬日限定" : m.unit + " · " + m.flavor) + "</div>" +
        '<div class="l-atlas-state">' + (lit ? "已点亮" : "未点亮") + "</div>" +
      "</div>"
    );
  }

  function renderAtlas() {
    var grid = $("lAtlasGrid");
    var html = "";
    MOODS.forEach(function (m) {
      html += atlasCardHtml(m, state.archive.atlas.indexOf(m.id) >= 0, false);
    });
    MOODS.forEach(function (m) {
      html += atlasCardHtml(m, state.archive.limitedAtlas.indexOf(m.id) >= 0, true);
    });
    grid.innerHTML = html;
  }

  function formatWallTime(ts) {
    var diff = Math.max(0, Date.now() - ts);
    if (diff < 60 * 1000) return "刚刚";
    if (diff < 60 * 60 * 1000) return Math.floor(diff / 60000) + " 分钟前";
    var d = new Date(ts);
    return pad2(d.getHours()) + ":" + pad2(d.getMinutes());
  }

  function wallCardHtml(record, result, isMine, timeLabel) {
    return (
      '<div class="l-wall-card' + (isMine ? " is-mine" : "") + '">' +
        '<div class="l-wall-top">' +
          '<span class="l-wall-badge' + (result.edition === "winter" ? " is-limited" : "") + '">' +
            (isMine ? "我的新作" : "路人特调") + (result.edition === "winter" ? " · 冬日限定" : "") + "</span>" +
          '<span class="l-wall-time">' + timeLabel + "</span>" +
        "</div>" +
        '<div class="l-wall-name">《' + result.name + "》</div>" +
        '<div class="l-wall-meta">' + result.mood.unit + " · " + result.mood.flavor +
          result.ingredientWords.map(function (w) { return " ＋ " + w; }).join("") + "</div>" +
        '<div class="l-wall-quote">' + result.quote + "</div>" +
        '<div class="l-wall-foot">' +
          '<span class="l-wall-serial">' + result.serialCode + "</span>" +
          '<button class="l-wall-btn" type="button" data-mood="' + record.moodId + '" data-ings="' + record.ingIds.join(",") + '">照这瓶调 →</button>' +
        "</div>" +
      "</div>"
    );
  }

  function buildWallItems() {
    var items = [];
    state.archive.mine.slice(0, 3).forEach(function (rec) {
      items.push({
        record: rec,
        result: buildSodaResult(rec.moodId, rec.ingIds, new Date(rec.ts)),
        isMine: true,
        timeLabel: formatWallTime(rec.ts)
      });
    });
    var today = new Date();
    WALL_PRESETS.forEach(function (p) {
      items.push({
        record: p,
        result: buildSodaResult(p.moodId, p.ingIds, today),
        isMine: false,
        timeLabel: p.time
      });
    });
    return items;
  }

  function filterWallItems(items) {
    if (state.wallFilter === "mine") {
      return items.filter(function (item) { return item.isMine; });
    }
    if (state.wallFilter === "winter") {
      return items.filter(function (item) { return item.result.edition === "winter"; });
    }
    return items;
  }

  function renderWall() {
    var list = $("lWallList");
    var items = filterWallItems(buildWallItems());
    $("lWallMeta").textContent = items.length + " 瓶";
    var filters = document.querySelectorAll("#lWallFilters button");
    for (var i = 0; i < filters.length; i++) {
      var active = filters[i].dataset.wallFilter === state.wallFilter;
      filters[i].classList.toggle("is-active", active);
      filters[i].setAttribute("aria-pressed", active ? "true" : "false");
    }
    if (!items.length) {
      list.innerHTML = '<div class="l-wall-empty">还没有符合条件的汽水</div>';
      return;
    }
    var html = "";
    items.forEach(function (item) {
      html += wallCardHtml(item.record, item.result, item.isMine, item.timeLabel);
    });
    list.innerHTML = html;
  }

  function applyRecipe(moodId, ingIds) {
    if (state.shaking || !isMoodId(moodId)) return;
    var valid = normalizeIngredientIds(ingIds);
    if (valid.length < 2) return;
    state.phase = "form";
    state.result = null;
    state.moodId = moodId;
    state.ingIds = valid;
    $("lResult").hidden = true;
    $("lForm").hidden = false;
    selectLandingMood(moodId);
    renderIngredients();
    $("landingScroll").scrollTo({ top: 0, behavior: "auto" });
    showToast("已照这瓶调好配方，摇一摇开酿吧");
    var form = $("lForm");
    form.classList.remove("is-flash");
    void form.offsetWidth;
    form.classList.add("is-flash");
  }

  /* ---------------- copy & poster ---------------- */
  function copyText(text, okMsg) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      showToast(ok ? okMsg : "复制失败，请打开海报后长按保存再手动分享");
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { showToast(okMsg); }, fallback);
    } else {
      fallback();
    }
  }

  function copyResultShare() {
    if (!state.result) return;
    copyText(buildShareText(state.result), "分享文案已复制，去发给朋友吧");
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    var radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  function wrapText(ctx, text, maxWidth) {
    var lines = [];
    var line = "";
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      var test = line + ch;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = ch;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function drawChipRow(ctx, labels, centerX, centerY, height) {
    var font = '500 20px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.font = font;
    var padX = 16;
    var gap = 10;
    var widths = labels.map(function (t) { return Math.ceil(ctx.measureText(t).width) + padX * 2; });
    var total = widths.reduce(function (a, b) { return a + b; }, 0) + gap * (labels.length - 1);
    var x = centerX - total / 2;
    var top = centerY - height / 2;
    labels.forEach(function (text, i) {
      var w = widths[i];
      roundRectPath(ctx, x, top, w, height, height / 2);
      if (i === 0) {
        ctx.fillStyle = "rgba(255, 216, 150, 0.18)";
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 216, 150, 0.62)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = "#ffe9c2";
      } else {
        ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = "rgba(243, 234, 215, 0.86)";
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, x + w / 2, centerY + 1);
      x += w + gap;
    });
  }

  function drawMetric(ctx, label, valueText, percent, y, fillA, fillB) {
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.font = '500 21px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = "rgba(243, 234, 215, 0.74)";
    ctx.fillText(label, 76, y);
    ctx.textAlign = "right";
    ctx.font = '700 26px "Songti SC", "STSong", serif';
    ctx.fillStyle = "#ffe9c2";
    ctx.fillText(valueText, 674, y + 2);
    var barY = y + 16;
    var barW = 598;
    roundRectPath(ctx, 76, barY, barW, 8, 4);
    ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
    ctx.fill();
    var fillW = Math.max(8, Math.round(barW * percent / 100));
    var grad = ctx.createLinearGradient(76, 0, 76 + barW, 0);
    grad.addColorStop(0, fillA);
    grad.addColorStop(1, fillB);
    roundRectPath(ctx, 76, barY, fillW, 8, 4);
    ctx.fillStyle = grad;
    ctx.fill();
  }

  function drawPosterCanvas(result) {
    var canvas = document.createElement("canvas");
    canvas.width = 750;
    canvas.height = 1200;
    var ctx = canvas.getContext("2d");
    var mood = result.mood;

    // 背景
    var bg = ctx.createLinearGradient(0, 0, 0, 1200);
    bg.addColorStop(0, "#0a2236");
    bg.addColorStop(0.48, "#061826");
    bg.addColorStop(1, "#030d16");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 750, 1200);

    var glow = ctx.createRadialGradient(375, 500, 10, 375, 500, 330);
    glow.addColorStop(0, mood.color);
    glow.addColorStop(0.42, "rgba(255, 190, 110, 0.16)");
    glow.addColorStop(1, "rgba(4, 16, 27, 0)");
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = glow;
    ctx.fillRect(0, 120, 750, 760);
    ctx.globalAlpha = 1;

    // 票根边框
    roundRectPath(ctx, 34, 34, 682, 1132, 34);
    ctx.strokeStyle = "rgba(255, 224, 170, 0.3)";
    ctx.lineWidth = 2;
    ctx.stroke();
    roundRectPath(ctx, 48, 48, 654, 1104, 26);
    ctx.strokeStyle = "rgba(255, 224, 170, 0.1)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // 顶部品牌
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.font = '600 30px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = "#ffe6b8";
    ctx.fillText("情绪汽水铺", 72, 106);
    ctx.textAlign = "right";
    ctx.font = '400 20px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = "rgba(255, 230, 190, 0.62)";
    ctx.fillText(result.edition === "winter" ? "冬日特调 · 票根" : "今日特调 · 票根", 678, 104);
    ctx.strokeStyle = "rgba(255, 224, 170, 0.2)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(72, 132);
    ctx.lineTo(678, 132);
    ctx.stroke();

    // 杯名
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff2d8";
    ctx.shadowColor = "rgba(255, 160, 80, 0.25)";
    ctx.shadowBlur = 22;
    ctx.font = '700 64px "Songti SC", "STSong", "Noto Serif SC", serif';
    ctx.fillText(result.nameLine1, 375, 226);
    ctx.fillText(result.nameLine2, 375, 302);
    ctx.shadowBlur = 0;
    ctx.shadowColor = "transparent";

    // 瓶身（矢量绘制，不依赖外部图片，file:// 与真机 Canvas 都能稳定导出）
    var capGrad = ctx.createLinearGradient(350, 380, 400, 410);
    capGrad.addColorStop(0, "#fff2d8");
    capGrad.addColorStop(1, "rgba(255, 220, 160, 0.55)");
    roundRectPath(ctx, 350, 382, 50, 26, 8);
    ctx.fillStyle = capGrad;
    ctx.fill();

    var bodyGrad = ctx.createLinearGradient(310, 440, 440, 706);
    bodyGrad.addColorStop(0, mood.color);
    bodyGrad.addColorStop(0.58, mood.deep);
    bodyGrad.addColorStop(1, "#142638");
    ctx.beginPath();
    ctx.moveTo(356, 406);
    ctx.lineTo(394, 406);
    ctx.lineTo(394, 460);
    ctx.quadraticCurveTo(446, 480, 444, 540);
    ctx.lineTo(444, 664);
    ctx.quadraticCurveTo(444, 706, 404, 706);
    ctx.lineTo(346, 706);
    ctx.quadraticCurveTo(306, 706, 306, 664);
    ctx.lineTo(306, 540);
    ctx.quadraticCurveTo(304, 480, 356, 460);
    ctx.closePath();
    ctx.fillStyle = bodyGrad;
    ctx.globalAlpha = 0.94;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.34)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // 玻璃高光
    roundRectPath(ctx, 324, 532, 14, 132, 7);
    ctx.fillStyle = "rgba(255, 255, 255, 0.26)";
    ctx.fill();
    roundRectPath(ctx, 344, 560, 6, 72, 3);
    ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
    ctx.fill();

    // 瓶内气泡
    var bubbles = [
      { x: 392, y: 560, r: 5 }, { x: 414, y: 612, r: 7 }, { x: 378, y: 648, r: 4 },
      { x: 420, y: 670, r: 4 }, { x: 360, y: 600, r: 3 }, { x: 404, y: 690, r: 3 }
    ];
    bubbles.forEach(function (b) {
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
      ctx.fill();
    });

    // 瓶标
    roundRectPath(ctx, 306, 592, 138, 56, 8);
    ctx.fillStyle = "rgba(4, 16, 27, 0.46)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 235, 200, 0.28)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = "#fff4de";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '700 28px "Songti SC", "STSong", serif';
    ctx.fillText(mood.unit, 375, 621);

    // 编号印章
    ctx.save();
    ctx.translate(586, 398);
    ctx.rotate(0.055);
    roundRectPath(ctx, -120, -45, 240, 90, 14);
    ctx.fillStyle = "rgba(6, 20, 33, 0.6)";
    ctx.fill();
    if (ctx.setLineDash) ctx.setLineDash([8, 6]);
    ctx.strokeStyle = "rgba(255, 224, 170, 0.62)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    if (ctx.setLineDash) ctx.setLineDash([]);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffe6b8";
    ctx.font = '700 22px "Songti SC", "STSong", serif';
    ctx.fillText(result.serialCode, 0, -9);
    ctx.font = '400 15px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = "rgba(255, 230, 190, 0.68)";
    ctx.fillText(result.editionLabel.split("").join(" "), 0, 20);
    ctx.restore();

    // 风味副标
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "rgba(255, 230, 190, 0.86)";
    ctx.font = '600 28px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(mood.title, 375, 760);

    // 配方 chips
    drawChipRow(ctx, [mood.flavor].concat(result.ingredientWords), 375, 808, 38);

    // 两项指标
    drawMetric(ctx, "回甘指数", String(result.sweetness), result.sweetness, 878, "#ffca7a", "#ff8d4d");
    drawMetric(ctx, "气泡浓度", result.fizz + "%", result.fizz, 932, "#9fe4ff", "#5eb8ef");

    // 分隔线
    ctx.strokeStyle = "rgba(255, 224, 170, 0.18)";
    ctx.beginPath();
    ctx.moveTo(72, 986);
    ctx.lineTo(678, 986);
    ctx.stroke();

    // 回甘签
    ctx.font = '500 27px "Songti SC", "STSong", serif';
    ctx.fillStyle = "#ffe8c0";
    ctx.textAlign = "center";
    var lines = wrapText(ctx, result.quote, 600).slice(0, 2);
    var quoteY = lines.length === 1 ? 1028 : 1018;
    lines.forEach(function (line, idx) {
      ctx.fillText(line, 375, quoteY + idx * 40);
    });

    // 页脚
    ctx.textAlign = "left";
    ctx.font = '400 18px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = "rgba(243, 234, 215, 0.52)";
    ctx.fillText(result.dateLabel + " · " + result.editionLabel, 72, 1134);
    ctx.textAlign = "right";
    ctx.fillText("仅供娱乐 · 情绪创意互动", 678, 1134);

    return canvas;
  }

  function openPoster() {
    if (!state.result) return;
    try {
      var canvas = drawPosterCanvas(state.result);
      var dataUrl = canvas.toDataURL("image/png");
      $("posterImg").src = dataUrl;
      $("posterImg").alt = state.result.name + " · 情绪汽水票根海报";
      $("posterTitle").textContent = state.result.edition === "winter" ? "冬日特调 · 票根海报" : "今日特调 · 票根海报";
      var link = $("posterDownload");
      link.href = dataUrl;
      link.download = "情绪汽水-" + state.result.serialCode.replace(/[^\w.-]/g, "_") + ".png";
      $("posterModal").hidden = false;
      state.posterOpen = true;
    } catch (e) {
      showToast("海报生成失败，请刷新页面后再试");
    }
  }

  function closePoster() {
    $("posterModal").hidden = true;
    state.posterOpen = false;
  }

  /* ---------------- toast ---------------- */
  var toastTimer = null;
  function showToast(text) {
    var t = $("toast");
    t.textContent = text;
    t.classList.add("is-show");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { t.classList.remove("is-show"); }, 2600);
  }

  /* ---------------- boot ---------------- */
  function init() {
    buildWidgetPills();
    buildLandingMoods();
    buildIngredients();
    makeBubbles();
    selectCardMood("sun");
    selectLandingMood("sun");
    renderIngredients();
    renderStats();
    renderAtlas();
    renderWall();

    $("wCta").addEventListener("click", openLandingFromCard);
    $("lShake").addEventListener("click", shakeBrew);
    $("lAgain").addEventListener("click", resetBrew);
    $("lRandomBtn").addEventListener("click", randomBrew);
    $("lPosterBtn").addEventListener("click", openPoster);
    $("lCopyBtn").addEventListener("click", copyResultShare);
    $("posterClose").addEventListener("click", closePoster);
    $("posterCopy").addEventListener("click", copyResultShare);
    $("posterDownload").addEventListener("click", function () {
      showToast("海报已开始下载，去相册或下载目录看看");
    });
    $("posterModal").addEventListener("click", function (e) {
      if (e.target === $("posterModal")) closePoster();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && state.posterOpen) closePoster();
    });
    $("lWallList").addEventListener("click", function (e) {
      var btn = e.target.closest(".l-wall-btn");
      if (!btn) return;
      applyRecipe(btn.dataset.mood, btn.dataset.ings ? btn.dataset.ings.split(",") : []);
    });
    $("lWallFilters").addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-wall-filter]");
      if (!btn) return;
      state.wallFilter = btn.dataset.wallFilter;
      renderWall();
    });
    $("sizeSeg").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-size]");
      if (b) setWidgetSize(b.dataset.size);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();