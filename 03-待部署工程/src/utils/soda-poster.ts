import { SodaResult } from "../constants/soda";

/** 2D Canvas 最小类型（避免页面强依赖 DOM 类型，同时兼容真机 Canvas 2D 节点） */
export interface PosterGradient {
  addColorStop: (offset: number, color: string) => void;
}

export interface PosterContext {
  fillStyle: string | PosterGradient;
  strokeStyle: string | PosterGradient;
  lineWidth: number;
  font: string;
  textAlign: string;
  textBaseline: string;
  globalAlpha: number;
  shadowColor: string;
  shadowBlur: number;
  createLinearGradient: (x0: number, y0: number, x1: number, y1: number) => PosterGradient;
  createRadialGradient: (x0: number, y0: number, r0: number, x1: number, y1: number, r1: number) => PosterGradient;
  fillRect: (x: number, y: number, w: number, h: number) => void;
  beginPath: () => void;
  closePath: () => void;
  moveTo: (x: number, y: number) => void;
  lineTo: (x: number, y: number) => void;
  quadraticCurveTo: (cpx: number, cpy: number, x: number, y: number) => void;
  arc: (x: number, y: number, r: number, start: number, end: number) => void;
  fill: () => void;
  stroke: () => void;
  save: () => void;
  restore: () => void;
  translate: (x: number, y: number) => void;
  rotate: (angle: number) => void;
  fillText: (text: string, x: number, y: number) => void;
  measureText: (text: string) => { width: number };
  setLineDash?: (segments: number[]) => void;
}

export interface PosterCanvasNode {
  width: number;
  height: number;
  getContext: (contextId: "2d") => PosterContext;
  toDataURL: (type?: string) => string;
}

export const POSTER_WIDTH = 750;
export const POSTER_HEIGHT = 1200;

function roundRectPath(
  ctx: PosterContext,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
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

function spacedLabel(label: string): string {
  return label.split("").join(" ");
}

function wrapText(ctx: PosterContext, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text.charAt(i);
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = ch;
    } else {
      line = test;
    }
  }
  if (line) {
    lines.push(line);
  }
  return lines;
}

function drawChipRow(
  ctx: PosterContext,
  labels: string[],
  centerX: number,
  centerY: number,
  height: number,
): void {
  ctx.font = '500 20px "PingFang SC", "Microsoft YaHei", sans-serif';
  const padX = 16;
  const gap = 10;
  const widths = labels.map((text) => Math.ceil(ctx.measureText(text).width) + padX * 2);
  const total =
    widths.reduce((sum, width) => sum + width, 0) + gap * (labels.length - 1);
  let x = centerX - total / 2;
  const top = centerY - height / 2;
  labels.forEach((text, index) => {
    const width = widths[index];
    roundRectPath(ctx, x, top, width, height, height / 2);
    if (index === 0) {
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
    ctx.fillText(text, x + width / 2, centerY + 1);
    x += width + gap;
  });
}

function drawMetric(
  ctx: PosterContext,
  label: string,
  valueText: string,
  percent: number,
  y: number,
  fillA: string,
  fillB: string,
): void {
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = '500 21px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillStyle = "rgba(243, 234, 215, 0.74)";
  ctx.fillText(label, 76, y);
  ctx.textAlign = "right";
  ctx.font = '700 26px "Songti SC", "STSong", serif';
  ctx.fillStyle = "#ffe9c2";
  ctx.fillText(valueText, 674, y + 2);
  const barY = y + 16;
  const barW = 598;
  roundRectPath(ctx, 76, barY, barW, 8, 4);
  ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
  ctx.fill();
  const fillW = Math.max(8, Math.round((barW * percent) / 100));
  const grad = ctx.createLinearGradient(76, 0, 76 + barW, 0);
  grad.addColorStop(0, fillA);
  grad.addColorStop(1, fillB);
  roundRectPath(ctx, 76, barY, fillW, 8, 4);
  ctx.fillStyle = grad;
  ctx.fill();
}

/**
 * 在 Canvas 2D 节点上绘制竖版票根海报（750×1200）。
 * 瓶身用矢量路径绘制，不依赖远程图片，避免跨域画布污染与图片加载失败。
 */
export function drawSodaPoster(canvas: PosterCanvasNode, result: SodaResult): void {
  const ctx = canvas.getContext("2d");
  const mood = result.mood;

  // 背景
  const bg = ctx.createLinearGradient(0, 0, 0, POSTER_HEIGHT);
  bg.addColorStop(0, "#0a2236");
  bg.addColorStop(0.48, "#061826");
  bg.addColorStop(1, "#030d16");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);

  const glow = ctx.createRadialGradient(375, 500, 10, 375, 500, 330);
  glow.addColorStop(0, mood.color);
  glow.addColorStop(0.42, "rgba(255, 190, 110, 0.16)");
  glow.addColorStop(1, "rgba(4, 16, 27, 0)");
  ctx.globalAlpha = 0.42;
  ctx.fillStyle = glow;
  ctx.fillRect(0, 120, POSTER_WIDTH, 760);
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
  ctx.fillText(
    result.edition === "winter" ? "冬日特调 · 票根" : "今日特调 · 票根",
    678,
    104,
  );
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

  // 瓶身（矢量）
  const capGrad = ctx.createLinearGradient(350, 380, 400, 410);
  capGrad.addColorStop(0, "#fff2d8");
  capGrad.addColorStop(1, "rgba(255, 220, 160, 0.55)");
  roundRectPath(ctx, 350, 382, 50, 26, 8);
  ctx.fillStyle = capGrad;
  ctx.fill();

  const bodyGrad = ctx.createLinearGradient(310, 440, 440, 706);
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
  const bubbles = [
    { x: 392, y: 560, r: 5 },
    { x: 414, y: 612, r: 7 },
    { x: 378, y: 648, r: 4 },
    { x: 420, y: 670, r: 4 },
    { x: 360, y: 600, r: 3 },
    { x: 404, y: 690, r: 3 },
  ];
  bubbles.forEach((bubble) => {
    ctx.beginPath();
    ctx.arc(bubble.x, bubble.y, bubble.r, 0, Math.PI * 2);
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
  if (typeof ctx.setLineDash === "function") {
    ctx.setLineDash([8, 6]);
  }
  ctx.strokeStyle = "rgba(255, 224, 170, 0.62)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  if (typeof ctx.setLineDash === "function") {
    ctx.setLineDash([]);
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffe6b8";
  ctx.font = '700 22px "Songti SC", "STSong", serif';
  ctx.fillText(result.serialCode, 0, -9);
  ctx.font = '400 15px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillStyle = "rgba(255, 230, 190, 0.68)";
  ctx.fillText(spacedLabel(result.editionLabel), 0, 20);
  ctx.restore();

  // 风味副标
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "rgba(255, 230, 190, 0.86)";
  ctx.font = '600 28px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(mood.title, 375, 760);

  // 配方 chips
  drawChipRow(ctx, [mood.flavor, ...result.ingredientWords], 375, 808, 38);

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
  const lines = wrapText(ctx, result.quote, 600).slice(0, 2);
  const quoteY = lines.length === 1 ? 1028 : 1018;
  lines.forEach((line, index) => {
    ctx.fillText(line, 375, quoteY + index * 40);
  });

  // 页脚
  ctx.textAlign = "left";
  ctx.font = '400 18px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillStyle = "rgba(243, 234, 215, 0.52)";
  ctx.fillText(result.dateLabel + " · " + result.editionLabel, 72, 1134);
  ctx.textAlign = "right";
  ctx.fillText("仅供娱乐 · 情绪创意互动", 678, 1134);
}