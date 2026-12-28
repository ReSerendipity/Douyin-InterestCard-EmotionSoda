export type MoodId = "sun" | "soft" | "damp" | "spark";

export type Edition = "daily" | "winter";

export interface MoodItem {
  id: MoodId;
  /** 单字心情，例如「晴」 */
  unit: string;
  /** 风味名，例如「橘子汽水」 */
  flavor: string;
  /** 主标题，例如「晴 · 橘子汽水」 */
  title: string;
  /** 一句情绪文案 */
  line: string;
  /** 风味描述 */
  desc: string;
  /** 主题色（用于光晕、胶囊圆点与海报） */
  color: string;
  /** 主题深色（用于海报瓶身渐变） */
  deep: string;
  /** 生成汽水名时使用的基底词 */
  base: string;
  /** 回甘签 */
  quote: string;
  /** 汽水瓶图（透明底 PNG，转存后的 https 地址） */
  imageUrl: string;
}

export interface IngredientItem {
  id: string;
  word: string;
  note: string;
  scent: string;
}

export interface SodaResult {
  name: string;
  nameLine1: string;
  nameLine2: string;
  /** 数字编号（100–999，同日同配方稳定） */
  serial: number;
  /** 带日期前缀的票根编号，例如 NO.20261219-328 */
  serialCode: string;
  /** 出杯日期 YYYYMMDD */
  dateKey: string;
  /** 展示日期 YYYY.MM.DD */
  dateLabel: string;
  /** 版本：daily 普通今日限定；winter 同时加入 3 种冬日配料触发的隐藏限定 */
  edition: Edition;
  /** 版本展示文案：今日限定 / 冬日限定 */
  editionLabel: string;
  sweetness: number;
  fizz: number;
  when: string;
  tasting: string;
  quote: string;
  chips: string[];
  mood: MoodItem;
  /** 按用户选择顺序排列的配料 id（2–3 个） */
  ingredientIds: string[];
  /** 按用户选择顺序排列的配料词（2–3 个） */
  ingredientWords: string[];
}

export interface WallRecord {
  moodId: MoodId;
  ingIds: string[];
  /** 出杯时间戳 */
  ts: number;
}

export interface WallPreset {
  id: string;
  moodId: MoodId;
  ingIds: string[];
  /** 汽水墙展示用的相对时间文案（零后端预置样本） */
  time: string;
}

export interface BrewArchive {
  /** 累计已酿瓶数 */
  brews: number;
  /** 当天日期键，跨天自动重置今日计数 */
  todayKey: string;
  /** 今日已酿瓶数 */
  todayCount: number;
  /** 已点亮的普通瓶型（图鉴 4 格） */
  atlas: MoodId[];
  /** 已点亮的限定瓶型（冬日限定图鉴 4 格） */
  limitedAtlas: MoodId[];
  /** 我酿过的汽水（最新在前，最多保留 12 条） */
  mine: WallRecord[];
}

/**
 * 部署第 5 步：把以下占位符替换为
 * `interest-card-cli transfer-file .tmp/xxx --json` 返回的 data.url：
 * - https://lf-aihub.douyinpic.com/obj/developer/card_7720960024587078435_ext/imagex-q75/66b32bb45824.jpg   ← .tmp/emo-soda-hero-16x9.jpg（落地页顶部氛围图，由 upload-assets 同名横图复制）
 * - https://lf-aihub.douyinpic.com/obj/developer/card_7720960024587078435_ext/imagex-q75/6426b8d45dd0.png   ← .tmp/bottle-sun.png
 * - https://lf-aihub.douyinpic.com/obj/developer/card_7720960024587078435_ext/imagex-q75/1a6163cf3e25.png  ← .tmp/bottle-soft.png
 * - https://lf-aihub.douyinpic.com/obj/developer/card_7720960024587078435_ext/imagex-q75/69d373572b4b.png  ← .tmp/bottle-plum.png
 * - https://lf-aihub.douyinpic.com/obj/developer/card_7720960024587078435_ext/imagex-q75/26444001b474.png  ← .tmp/bottle-cola.png
 * 同一批地址也要同步写入 opencard/src/pages/index/soda-data.ts。
 */
export const HERO_IMAGE_URL = "https://lf-aihub.douyinpic.com/obj/developer/card_7720960024587078435_ext/imagex-q75/66b32bb45824.jpg";

export const MOODS: MoodItem[] = [
  {
    id: "sun",
    unit: "晴",
    flavor: "橘子汽水",
    title: "晴 · 橘子汽水",
    line: "把开心装进气泡里",
    desc: "明亮的橘子甜香先冲上来，气泡在舌尖轻轻炸开，像傍晚六点还舍不得落下的太阳。",
    color: "#FFB84D",
    deep: "#FF8A3D",
    base: "橘子日落",
    quote: "把今天的好心情，记得留一口到明天。",
    imageUrl: "https://lf-aihub.douyinpic.com/obj/developer/card_7720960024587078435_ext/imagex-q75/6426b8d45dd0.png",
  },
  {
    id: "soft",
    unit: "软",
    flavor: "海盐苏打",
    title: "软 · 海盐苏打",
    line: "允许自己慢半拍",
    desc: "细腻的咸味托住疲惫，气泡又轻又慢，像海浪退下去以后，脚背上留下的一点凉。",
    color: "#8ED8FF",
    deep: "#4EAEE0",
    base: "海盐气泡",
    quote: "慢一点也没关系，汽水又不会跑。",
    imageUrl: "https://lf-aihub.douyinpic.com/obj/developer/card_7720960024587078435_ext/imagex-q75/1a6163cf3e25.png",
  },
  {
    id: "damp",
    unit: "潮",
    flavor: "雨夜梅子",
    title: "潮 · 雨夜梅子",
    line: "阴天也有它的味道",
    desc: "酸酸甜甜的梅子在舌尖化开，带着一点雨夜的潮湿和安静，适合把心事泡软。",
    color: "#C7A3FF",
    deep: "#8C5BD9",
    base: "梅子电台",
    quote: "雨会停的，梅子也会慢慢变甜。",
    imageUrl: "https://lf-aihub.douyinpic.com/obj/developer/card_7720960024587078435_ext/imagex-q75/69d373572b4b.png",
  },
  {
    id: "spark",
    unit: "燃",
    flavor: "姜汁可乐",
    title: "燃 · 姜汁可乐",
    line: "把劲儿攒回来",
    desc: "姜的辛辣和可乐的甜撞在一起，咕嘟咕嘟冒着泡，像给自己重新点了一把火。",
    color: "#FF8A66",
    deep: "#E0472F",
    base: "姜汁烟花",
    quote: "先把这口气喝下去，再接着往前冲。",
    imageUrl: "https://lf-aihub.douyinpic.com/obj/developer/card_7720960024587078435_ext/imagex-q75/26444001b474.png",
  },
];

export const INGREDIENTS: IngredientItem[] = [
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
  { id: "fireplace", word: "壁炉", note: "听木头轻轻响", scent: "松木的暖烟香" },
];

/** 冬日配料：同时加入 3 种不同冬日配料，触发「冬日限定」隐藏款 */
export const WINTER_INGREDIENT_IDS: string[] = ["snow", "scarf", "cocoa", "fireplace"];

/** 全部可选配方数：4 种心情 ×（C(12,2) + C(12,3)）= 1144 */
export const TOTAL_RECIPE_COUNT =
  MOODS.length *
  ((INGREDIENTS.length * (INGREDIENTS.length - 1)) / 2 +
    (INGREDIENTS.length * (INGREDIENTS.length - 1) * (INGREDIENTS.length - 2)) / 6);

export const WHEN_LIST = [
  "今晚 22:00 之前",
  "回家的路上",
  "周五下班后",
  "下一场雨来的时候",
  "睡前半小时",
  "明天早起的十分钟",
];

/** 本地储存键：计数 / 图鉴 / 我的汽水墙共用一份档案 */
export const STORAGE_KEY = "emotion_soda_shop_v2";

/** 本地汽水墙预置样本：覆盖 4 种瓶型与 2–3 种配料，零后端即可展示「别人酿的」 */
export const WALL_PRESETS: WallPreset[] = [
  { id: "w1", moodId: "damp", ingIds: ["rain", "chestnut"], time: "11 分钟前" },
  { id: "w2", moodId: "sun", ingIds: ["breeze", "moon"], time: "26 分钟前" },
  { id: "w3", moodId: "soft", ingIds: ["wave", "bread"], time: "42 分钟前" },
  { id: "w4", moodId: "spark", ingIds: ["song", "chestnut"], time: "1 小时前" },
  { id: "w5", moodId: "sun", ingIds: ["scarf", "cocoa"], time: "1 小时前" },
  { id: "w6", moodId: "damp", ingIds: ["rain", "moon", "song"], time: "2 小时前" },
  { id: "w7", moodId: "soft", ingIds: ["snow", "scarf", "cocoa"], time: "2 小时前" },
  { id: "w8", moodId: "spark", ingIds: ["fireplace", "cocoa", "snow"], time: "3 小时前" },
];

export function isWinterIngredient(id: string): boolean {
  return WINTER_INGREDIENT_IDS.includes(id);
}

export function isMoodId(value: string): value is MoodId {
  return value === "sun" || value === "soft" || value === "damp" || value === "spark";
}

export function findMood(id: MoodId): MoodItem {
  for (const item of MOODS) {
    if (item.id === id) {
      return item;
    }
  }
  return MOODS[0];
}

export function findIngredient(id: string): IngredientItem {
  for (const item of INGREDIENTS) {
    if (item.id === id) {
      return item;
    }
  }
  return INGREDIENTS[0];
}

/** 过滤出合法、不重复的配料 id（保持选择顺序，最多 3 个） */
export function normalizeIngredientIds(raw: string[]): string[] {
  const result: string[] = [];
  for (const id of raw) {
    if (result.length >= 3) {
      break;
    }
    if (result.includes(id)) {
      continue;
    }
    if (INGREDIENTS.some((item) => item.id === id)) {
      result.push(id);
    }
  }
  return result;
}

/** 冬日隐藏款判定：选满 3 种且全部来自冬日配料 */
export function isWinterLimitedRecipe(ingIds: string[]): boolean {
  const valid = normalizeIngredientIds(ingIds);
  return valid.length === 3 && valid.every((id) => isWinterIngredient(id));
}

/** 解析分享链接里的 recipe=a,b,c 参数，仅保留 2–3 个合法配料 */
export function parseRecipeParam(raw: string | undefined): string[] {
  if (!raw) {
    return [];
  }
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    decoded = raw;
  }
  const ids = normalizeIngredientIds(decoded.split(","));
  return ids.length >= 2 ? ids : [];
}

function pad2(value: number): string {
  return value < 10 ? "0" + String(value) : String(value);
}

/** 本地日期键 YYYYMMDD（用于编号前缀与今日计数） */
export function formatDateKey(date: Date): string {
  return `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}`;
}

/** 展示日期 YYYY.MM.DD */
export function formatDateLabel(date: Date): string {
  return `${date.getFullYear()}.${pad2(date.getMonth() + 1)}.${pad2(date.getDate())}`;
}

/** 票根编号：NO.日期-serial */
export function buildSerialCode(date: Date, serial: number): string {
  return `NO.${formatDateKey(date)}-${serial}`;
}

/** 从 YYYYMMDD 还原本地日期（用于重算「我的汽水墙」历史记录） */
export function dateFromKey(key: string): Date {
  if (!/^\d{8}$/.test(key)) {
    return new Date();
  }
  const year = Number(key.slice(0, 4));
  const month = Number(key.slice(4, 6));
  const day = Number(key.slice(6, 8));
  return new Date(year, month - 1, day);
}

/** FNV-1a 32 位哈希：相同心情与配料永远得到同一瓶汽水 */
export function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function buildSodaResult(
  moodId: MoodId,
  ingIds: string[],
  now: Date = new Date(),
): SodaResult {
  const mood = findMood(moodId);
  const validIds = normalizeIngredientIds(ingIds);
  const picked = validIds.map(findIngredient);
  const a = picked[0] ?? INGREDIENTS[0];
  const b = picked[1] ?? INGREDIENTS[1];
  const c = picked[2];

  const sortedIds = validIds.slice().sort().join(",");
  const seed = hashString(mood.id + "|" + sortedIds);
  const sweetness = 62 + (seed % 34); // 62 - 95
  const fizz = 55 + ((seed >>> 3) % 40); // 55 - 94
  const when = WHEN_LIST[(seed >>> 6) % WHEN_LIST.length];
  const serial = 100 + (seed % 900);
  const dateKey = formatDateKey(now);
  const limited = isWinterLimitedRecipe(validIds);
  const edition: Edition = limited ? "winter" : "daily";
  const editionLabel = limited ? "冬日限定" : "今日限定";

  const nameLine1 = a.word + "与" + b.word;
  const nameLine2 = "的" + mood.base;

  // 文案与所选配料一一对应：每个词都点明它贡献的风味，避免「换一杯还是同一句」
  let tasting =
    "入口是「" +
    a.word +
    "」带来的" +
    a.scent +
    "，中段慢慢浮起「" +
    b.word +
    "」的" +
    b.scent +
    "，最后落在「" +
    mood.line +
    "」的余味里。";
  if (c) {
    tasting +=
      "尾调还藏着一点「" + c.word + "」的" + c.scent + "，等你不经意的时候才冒出来。";
  }

  return {
    name: nameLine1 + nameLine2,
    nameLine1,
    nameLine2,
    serial,
    serialCode: buildSerialCode(now, serial),
    dateKey,
    dateLabel: formatDateLabel(now),
    edition,
    editionLabel,
    sweetness,
    fizz,
    when,
    tasting,
    quote: "「" + mood.quote + "」",
    chips: [mood.flavor, ...picked.map((item) => item.word)],
    mood,
    ingredientIds: validIds,
    ingredientWords: picked.map((item) => item.word),
  };
}

/** 复制/分享文案：引用杯名、配料、指标、回甘签与票根编号 */
export function buildShareText(result: SodaResult): string {
  return [
    `我在「情绪汽水铺」酿了一瓶《${result.name}》${result.edition === "winter" ? "（冬日限定）" : ""}：`,
    `${result.chips.join(" + ")}`,
    `回甘指数 ${result.sweetness} · 气泡浓度 ${result.fizz}%`,
    result.quote,
    `${result.serialCode} · ${result.dateLabel} · ${result.editionLabel}`,
    "把心情酿成汽水，来酿一瓶只属于今天心情的汽水。",
    "#情绪汽水铺 #把心情酿成汽水",
  ].join("\n");
}

/** 随机「再摇一瓶」：随机心情 + 2–3 种不重复配料，尽量避开当前这瓶 */
export function pickRandomRecipe(exclude?: {
  moodId: MoodId;
  ingIds: string[];
}): { moodId: MoodId; ingIds: string[] } {
  const excludeKey = exclude
    ? exclude.moodId + "|" + exclude.ingIds.slice().sort().join(",")
    : "";
  for (let attempt = 0; attempt < 8; attempt++) {
    const mood = MOODS[Math.floor(Math.random() * MOODS.length)];
    const pool = INGREDIENTS.map((item) => item.id);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    const count = Math.random() < 0.5 ? 2 : 3;
    const ingIds = pool.slice(0, count);
    const key = mood.id + "|" + ingIds.slice().sort().join(",");
    if (key !== excludeKey) {
      return { moodId: mood.id, ingIds };
    }
  }
  return { moodId: "sun", ingIds: ["breeze", "moon"] };
}

export function createEmptyArchive(now: Date = new Date()): BrewArchive {
  return {
    brews: 0,
    todayKey: formatDateKey(now),
    todayCount: 0,
    atlas: [],
    limitedAtlas: [],
    mine: [],
  };
}

/** 容错解析本地档案：遇到旧版本、脏数据或跨天都回到可用状态 */
export function normalizeArchive(raw: unknown, now: Date = new Date()): BrewArchive {
  const todayKey = formatDateKey(now);
  const empty = createEmptyArchive(now);
  if (typeof raw !== "string" || raw.length === 0) {
    return empty;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<BrewArchive> | null;
    if (!parsed || typeof parsed !== "object") {
      return empty;
    }
    const brews =
      typeof parsed.brews === "number" && parsed.brews >= 0
        ? Math.floor(parsed.brews)
        : 0;
    const sameDay = parsed.todayKey === todayKey;
    const todayCount = sameDay
      ? typeof parsed.todayCount === "number" && parsed.todayCount >= 0
        ? Math.floor(parsed.todayCount)
        : 0
      : 0;
    const atlas: MoodId[] = [];
    if (Array.isArray(parsed.atlas)) {
      for (const item of parsed.atlas) {
        if (typeof item === "string" && isMoodId(item) && !atlas.includes(item)) {
          atlas.push(item);
        }
      }
    }
    const limitedAtlas: MoodId[] = [];
    if (Array.isArray(parsed.limitedAtlas)) {
      for (const item of parsed.limitedAtlas) {
        if (typeof item === "string" && isMoodId(item) && !limitedAtlas.includes(item)) {
          limitedAtlas.push(item);
        }
      }
    }
    const mine: WallRecord[] = [];
    if (Array.isArray(parsed.mine)) {
      for (const item of parsed.mine) {
        if (!item || typeof item !== "object") {
          continue;
        }
        const rec = item as Partial<WallRecord>;
        if (
          typeof rec.moodId === "string" &&
          isMoodId(rec.moodId) &&
          Array.isArray(rec.ingIds) &&
          typeof rec.ts === "number"
        ) {
          const ingIds = normalizeIngredientIds(
            rec.ingIds.filter((id): id is string => typeof id === "string"),
          );
          if (ingIds.length >= 2) {
            mine.push({ moodId: rec.moodId, ingIds, ts: rec.ts });
          }
          if (mine.length >= 12) {
            break;
          }
        }
      }
    }
    return {
      brews,
      todayKey,
      todayCount,
      atlas,
      limitedAtlas,
      mine,
    };
  } catch {
    return empty;
  }
}

/** 出杯后记账：累计 +1、今日 +1、点亮瓶型、把自己的汽水放到墙上（最多 12 条） */
export function addBrewToArchive(
  archive: BrewArchive,
  result: SodaResult,
  ts: number = Date.now(),
): BrewArchive {
  const now = new Date(ts);
  const todayKey = formatDateKey(now);
  const sameDay = archive.todayKey === todayKey;
  const atlas = archive.atlas.includes(result.mood.id)
    ? archive.atlas
    : [...archive.atlas, result.mood.id];
  const limitedAtlas =
    result.edition === "winter" && !archive.limitedAtlas.includes(result.mood.id)
      ? [...archive.limitedAtlas, result.mood.id]
      : archive.limitedAtlas;
  const record: WallRecord = {
    moodId: result.mood.id,
    ingIds: result.ingredientIds.slice(),
    ts,
  };
  return {
    brews: archive.brews + 1,
    todayKey,
    todayCount: sameDay ? archive.todayCount + 1 : 1,
    atlas,
    limitedAtlas,
    mine: [record, ...archive.mine].slice(0, 12),
  };
}

/** 图鉴总进度：4 个普通瓶型 + 4 个冬日限定瓶型 = / 8 */
export function countArchiveAtlas(archive: BrewArchive): number {
  return archive.atlas.length + archive.limitedAtlas.length;
}

export interface BubbleSpec {
  left: string;
  size: number;
  duration: number;
  delay: number;
}

export const BUBBLES: BubbleSpec[] = [
  { left: "14%", size: 11, duration: 4.6, delay: 0.2 },
  { left: "24%", size: 7, duration: 3.8, delay: 1.1 },
  { left: "33%", size: 14, duration: 5.2, delay: 0.7 },
  { left: "45%", size: 8, duration: 4.1, delay: 1.8 },
  { left: "55%", size: 16, duration: 5.8, delay: 0.4 },
  { left: "66%", size: 9, duration: 4.4, delay: 1.5 },
  { left: "75%", size: 7, duration: 3.6, delay: 2.2 },
  { left: "84%", size: 12, duration: 5.0, delay: 0.9 },
];