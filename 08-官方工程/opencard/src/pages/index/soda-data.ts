export type MoodId = "sun" | "soft" | "damp" | "spark";

export interface MoodItem {
  id: MoodId;
  /** 单字心情，例如「晴」 */
  unit: string;
  /** 风味名，例如「橘子汽水」 */
  flavor: string;
  /** 卡面主标题，例如「晴 · 橘子汽水」 */
  title: string;
  /** 今日一杯的特调名，例如「橘子日落」（让卡面第一眼更像一杯出杯结果） */
  base: string;
  /** 心情胶囊文案，例如「晴 橘子汽水」 */
  pill: string;
  /** 一句情绪文案 */
  line: string;
  /** 汽水瓶图（透明底 PNG，转存后的 https 地址） */
  imageUrl: string;
}

/**
 * 部署第 5 步：把下面四个占位符替换为
 * `interest-card-cli transfer-file .tmp/bottle-xxx.png --json` 返回的 data.url。
 * 替换后执行 `interest-card-cli push` 与 `verify`。
 */
export const MOODS: MoodItem[] = [
  {
    id: "sun",
    unit: "晴",
    flavor: "橘子汽水",
    title: "晴 · 橘子汽水",
    base: "橘子日落",
    pill: "晴 橘子汽水",
    line: "把开心装进气泡里",
    imageUrl: "https://lf-aihub.douyinpic.com/obj/developer/card_7720960024587078435_ext/imagex-q75/6426b8d45dd0.png",
  },
  {
    id: "soft",
    unit: "软",
    flavor: "海盐苏打",
    title: "软 · 海盐苏打",
    base: "海盐气泡",
    pill: "软 海盐苏打",
    line: "允许自己慢半拍",
    imageUrl: "https://lf-aihub.douyinpic.com/obj/developer/card_7720960024587078435_ext/imagex-q75/1a6163cf3e25.png",
  },
  {
    id: "damp",
    unit: "潮",
    flavor: "雨夜梅子",
    title: "潮 · 雨夜梅子",
    base: "梅子电台",
    pill: "潮 雨夜梅子",
    line: "阴天也有它的味道",
    imageUrl: "https://lf-aihub.douyinpic.com/obj/developer/card_7720960024587078435_ext/imagex-q75/69d373572b4b.png",
  },
  {
    id: "spark",
    unit: "燃",
    flavor: "姜汁可乐",
    title: "燃 · 姜汁可乐",
    base: "姜汁烟花",
    pill: "燃 姜汁可乐",
    line: "把劲儿攒回来",
    imageUrl: "https://lf-aihub.douyinpic.com/obj/developer/card_7720960024587078435_ext/imagex-q75/26444001b474.png",
  },
];

export function findMood(id: MoodId): MoodItem {
  for (const item of MOODS) {
    if (item.id === id) {
      return item;
    }
  }
  return MOODS[0];
}