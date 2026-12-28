# 情绪汽水铺 · 用 TRAE 完成部署与发布（分步指引）

> 这份指引给「你 + TRAE」使用：本地能做的（选题、卡面/落地页源码、素材、文案）已经全部做完，剩下的是需要**登录创作者中心**的平台步骤。全部命令都在**拉取后的兴趣卡工程根目录**执行，并带 `--json`。
>
> 建议直接对 TRAE 说：「请先完整阅读 `C:\Users\Doro\APP\repository\Douyin-InterestCard\Douyin-InterestCard-EmotionSoda\03-待部署工程\TRAE-部署步骤.md`，并严格按里面步骤执行；需要我授权或扫码时再停下来告诉我。」
>
> 本包目录（V3，下称「素材包」）：`C:\Users\Doro\APP\repository\Douyin-InterestCard\Douyin-InterestCard-EmotionSoda\`。临时脚本/诊断文件请 TRAE 放自己的 workspace，不要混进工程或素材包。V3 更新内容见素材包根目录 `07-V3优化说明.md`（12 配料 / 1144 组合 / 冬日隐藏限定 / 8 格图鉴 / 卡面「今日特调」小标；V3 **没有新增文件**，按下方 overlay 表整文件覆盖即可）。

---

## 阶段 0 · 开工前检查（每次会话第一条命令）

```bash
interest-card-cli upgrade --check --json
```

- `data.updateAvailable: true` → `interest-card-cli upgrade --json`（确认 `ok:true`、`data.updatedCli:true`），然后重读工程内新刷新的 skill 再继续。
- 提示找不到命令：先装 CLI：`npx -y @open-dy/interest-card-cli@beta install --json`（本机已装过 v0.1.13，TRAE 终端里若 PATH 不同再执行这条即可）。
- 调用 `create` / `pull` / `push` 时在命令末尾带 `--caller-agent=trae`（不要写 `--caller-model`，除非确知模型标识；必须用 `=` 连接）。

## 阶段 1 · 登录授权 → 新建空白工程 → 拉取

1. 登录（链接授权）：

   ```bash
   interest-card-cli login --platform creator --json
   ```

   - 返回 `awaiting_authorization` 时，把 `data.userMessage` 一字不改发给创作者；创作者在已登录抖音创作者中心的浏览器里打开链接并点「确认授权」。
   - 创作者确认后，再执行一次 `interest-card-cli login --platform creator --json`，确认已登录（不再是 `awaiting_authorization` 即成功）。

2. 新建空白工程（**不要**传需求描述，也不要用 `create "<需求>"` 让平台 Agent 生成）：

   ```bash
   interest-card-cli create --blank --json
   ```

   成功返回 `data.status: "seeded"` 与 `data.projectId`。若 `CARD_BLANK_COPY_FAILED`：不要 pull、不要改走 reply，等几分钟重试一次。

3. 拉取到新目录（示例目录名 `soda-shop`，放创作者常用代码目录即可，不要放进素材包）：

   ```bash
   interest-card-cli pull <projectId> <本地新目录> --json
   ```

4. 进入工程目录后、写任何代码之前，**先改名**：

   ```bash
   interest-card-cli rename --name "把心情酿成汽水" --json
   ```

5. 读工程内几份 skill（路径从 `pull --json` 的 `data.skills[].path` 取）：
   - `douyin-interest-card-generate/SKILL.md` 与 `references/common/post-card-differences.md`（个人页作品规则必读）
   - `douyin-interest-card-generate/references/opencard/*`（组件、DSL、渲染差异）
   - `douyin-interest-card-design/SKILL.md`、`douyin-interest-card-capability`、`douyin-interest-card-browser`
   - 校验/截图规则以工程内 `douyin-interest-card-generate` 为准；若与本指引里的旧命令有出入，以工程内 skill 和 `interest-card-cli --help` 为准。

## 阶段 2 · 确认个人页作品形态 + 保存名称与简介

1. 打开工程根 `config/card-routing.json`，确认**顶层**有 `"cardType": "post"`（没有就补；保留其它字段；**不要**写 `isCardTypeUpdating`）。素材包 `config/card-routing.json` 已是补齐后的样子，可整文件覆盖。

   ```bash
   interest-card-cli push --message "补齐个人页作品形态" --caller-agent=trae --json
   ```

2. 先保存名称与简介（`publish config` 会回读）：

   ```bash
   interest-card-cli publish config --name "把心情酿成汽水" --summary "选一种此刻的心情，添上喜欢的风味配料，轻轻摇一摇，就能酿出一瓶只属于你的情绪汽水：有它独特的名字、配方和回甘指数。想喝什么味道，由你今天的心情决定。" --json
   ```

3. `feed/feed-card.json` 的标题字段在阶段 4 一起改（`RecommendReasonPrefix=把心情`、`RecommendReasonSuffix=酿成汽水`、`PlanName=情绪汽水铺 - 情绪解压互动投放计划`、`Button=进店开酿`）。

## 阶段 3 · 合并本地素材包（overlay）

假设素材包路径为 `$KIT`（`...\情绪汽水铺-兴趣卡`），工程根目录为 `$PRJ`。按下表逐个复制/覆盖：

| 素材包内文件 | 工程内目标 | 说明 |
| --- | --- | --- |
| `03-待部署工程/DESIGN.md` | `DESIGN.md` | 覆盖为空模板的占位 DESIGN.md（含视觉方向/分区/素材清单/合规自检） |
| `03-待部署工程/config/card-routing.json` | `config/card-routing.json` | 整文件覆盖；若工程的该文件与示例字段不同，只保证顶层有 `"cardType": "post"` |
| `03-待部署工程/opencard/src/app.css` | `opencard/src/app.css` | 覆盖；唯一 `:root` 位置，已写入主题 token（`--widget-bg: rgba(8,24,39,0.88)` 等） |
| `03-待部署工程/opencard/src/pages/index/index.tsx` | `opencard/src/pages/index/index.tsx` | 覆盖；V3 卡面 UI（眉题「今日特调 · 点心情换一杯」+ `.soda-special` 小标）+ 唯一 CTA 跳转 + `preloadMiniApp` |
| `03-待部署工程/opencard/src/pages/index/index.css` | `opencard/src/pages/index/index.css` | 覆盖；V3 卡面样式（含 `.soda-special` 暖金小标） |
| `03-待部署工程/opencard/src/pages/index/soda-data.ts` | `opencard/src/pages/index/soda-data.ts` | 新增；V3 四心情数据（新增 `base` 基底名 + 4 个图片 URL 占位符） |
| `03-待部署工程/src/app.css` | `src/app.css` | 覆盖；保留 `@import "weapp-tailwindcss";` 等两行，后接落地页动画（气泡/摇瓶/结果弹入/按钮渐变/进度条）与 V2 原生分享/隐私授权 Button 外观复位（`.soda-share-btn` / `.soda-privacy-btn`） |
| `03-待部署工程/src/app.config.ts` | `src/app.config.ts` | 覆盖；深色导航（`navigationBarTextStyle: 'white'`） |
| `03-待部署工程/src/pages/index/index.tsx` | `src/pages/index/index.tsx` | 覆盖；V3 落地页完整流程（12 配料与冬日标记/彩蛋提示、冬日限定结果徽章、8 格两行图鉴、2 条限定预置墙、V3.1 汽水墙筛选「全部 / 我的新作 / 冬日限定」与空态、计数条、结果、海报 Canvas、复制分享文案、原生分享、再摇一瓶、隐私弹窗） |
| `03-待部署工程/src/pages/index/index.config.ts` | `src/pages/index/index.config.ts` | 覆盖；`navigationStyle: 'custom'`、`navigationBarTextStyle: 'white'`、**`enableShareAppMessage: true`**（原生分享必需，不要删） |
| `03-待部署工程/src/constants/soda.ts` | `src/constants/soda.ts` | 新增；V3 四心情/12 配料/冬日限定规则、结果生成逻辑、日期编号、8 条预置汽水墙（含 2 条限定）、档案归一化（`limitedAtlas` 兼容）、分享文案、随机配方与 5 个图片 URL 占位符 |
| `03-待部署工程/src/utils/soda-poster.ts` | `src/utils/soda-poster.ts` | **V2 新增**；Canvas 2D 竖版票根海报绘制（750×1200，矢量瓶身，无远程图片依赖）；V3 增加冬日限定标题/印章/页脚分支 |
| `03-待部署工程/src/utils/soda-export.ts` | `src/utils/soda-export.ts` | **V2 新增**；海报 `toDataURL → writeFile(base64) → saveImageToPhotosAlbum → unlink` 与错误码文案（按官方 `microapp-canvas-save-image` 流程） |
| `03-待部署工程/upload-assets/emo-soda-hero-16x9.jpg` | `upload-assets/emo-soda-hero-16x9.jpg` | 新建 `upload-assets/` 目录；这张 16:9 横图供平台做「背景图四步」 |
| `03-待部署工程/feed/feed-card.template.json` | 参考用，**不要**直接覆盖 `feed/feed-card.json` | 阶段 4 把字段手工填进工程真正的 `feed/feed-card.json` |
| `03-待部署工程/platform-reply/合并reply一条.md` | 参考用 | 阶段 5 发合并 reply 时用 |
| `02-原型/assets/bottle-sun.png` 等 4 张瓶图 + `icon-512.png` | 先复制到工程根 `.tmp/`（阶段 5 转存用，`.tmp/` 不进 push） | 文件名见阶段 5 清单 |

**不要动**：`opencard/src/app.config.ts`（保持 `renderType: 'lynx'`）、`opencard/src/services/*`、`opencard/src/card-data/*`、`scripts/*`、`src/components/custom-nav-space.tsx`、`src/hooks/*`、`.dycard/*`、`package.json` / 锁文件。

复制完先 push 一次：

```bash
interest-card-cli push --message "情绪汽水铺卡面与落地页" --caller-agent=trae --json
```

确认 `ok:true` 且 `data.pushed` 包含 `upload-assets/emo-soda-hero-16x9.jpg`、`opencard/src/pages/index/index.tsx`、`src/pages/index/index.tsx`、`src/constants/soda.ts`、`src/utils/soda-poster.ts`、`src/utils/soda-export.ts`、`src/pages/index/index.config.ts` 等文件。若 `CARD_WS_CLOSED` 先原样重推一次。

## 阶段 4 · 改写 `feed/feed-card.json`

打开工程根 `feed/feed-card.json`，按 `feed/feed-card.template.json` 填/改以下字段（**AppID、CardAppID 保留工程原值不要动**）：

- `PlanName`: `情绪汽水铺 - 情绪解压互动投放计划`
- `Button`: `进店开酿`
- `RecommendReasonPrefix`: `把心情`
- `RecommendReasonSuffix`: `酿成汽水`
- `BgmConfig`: `{ "auto_play": true, "landing_behavior": "pause", "bgm_ducking_volume": 0.2 }`（已有 `BgmConfig` 就覆盖成这个值；工程 Feed Schema 若缺 `BgmConfig` 定义，按工程内 `feed-card-shell.md` 只同步该字段定义，不要为过校验删字段）
- `ContentInfoList`: 保持 1 项，`PageIndex` 为 `pages/index/index`（如原模板带别的参数请按工程内 skill 清理）；`PageURL` 用「获取小程序分享链接工具」按 `PageId=AppId`、`Query=pages/index/index`、`ShareChannel=copy`、`Channel=copy` 重新生成后替换（AppID/PageIndex 变了必须重新生成）
- 其余 `CardBackgroundUrl` / `PrimaryColor` / `BgMusicUrl` 留到阶段 5 收平台结果后再填（**不要编占位地址**）

## 阶段 5 · 素材转存 + 发唯一一条合并 reply

### 5.1 准备 `.tmp/` 并逐个 `transfer-file`

在工程根目录：

```bash
mkdir -p .tmp
cp "$KIT/02-原型/assets/bottle-sun.png"        .tmp/bottle-sun.png
cp "$KIT/02-原型/assets/bottle-soft.png"       .tmp/bottle-soft.png
cp "$KIT/02-原型/assets/bottle-plum.png"       .tmp/bottle-plum.png
cp "$KIT/02-原型/assets/bottle-cola.png"       .tmp/bottle-cola.png
cp "$KIT/02-原型/assets/icon-512.png"          .tmp/icon-512.png
cp upload-assets/emo-soda-hero-16x9.jpg        .tmp/emo-soda-hero-16x9.jpg
```

逐个转存（**在工程目录内**执行；`transfer-file` 不支持 `--project`；记下每个返回的 `data.url`）：

```bash
interest-card-cli transfer-file .tmp/bottle-sun.png --json
interest-card-cli transfer-file .tmp/bottle-soft.png --json
interest-card-cli transfer-file .tmp/bottle-plum.png --json
interest-card-cli transfer-file .tmp/bottle-cola.png --json
interest-card-cli transfer-file .tmp/icon-512.png --json
interest-card-cli transfer-file .tmp/emo-soda-hero-16x9.jpg --json
```

失败/超时按工程内 skill：超时后结果未知不要自动重传；审核失败保留文件并告诉创作者。

### 5.2 回填代码里的图片占位符（同一次改动）

把上一步返回的 https 地址原样替换到 **两处文件**（业务代码里每个 token 实际使用 1 次，共 9 处；`src/constants/soda.ts` 顶部注释也列出了这 5 个 token 名，全文替换会连注释一起替换，不影响运行）：

| 占位符 | 替换为（transfer-file 返回的 `data.url`） |
| --- | --- |
| `__BOTTLE_SUN_URL__` | `.tmp/bottle-sun.png` 的地址 |
| `__BOTTLE_SOFT_URL__` | `.tmp/bottle-soft.png` 的地址 |
| `__BOTTLE_PLUM_URL__` | `.tmp/bottle-plum.png` 的地址 |
| `__BOTTLE_COLA_URL__` | `.tmp/bottle-cola.png` 的地址 |
| `__HERO_IMAGE_URL__`（仅 `src/constants/soda.ts`） | `.tmp/emo-soda-hero-16x9.jpg` 的地址 |

检查没有漏网：在工程根搜索 `__BOTTLE`、`__HERO`、`__ICON`、`__TRANSFER` 应无命中（含注释；`feed-card.template.json` 不会进工程）。然后：

```bash
interest-card-cli push --message "填入汽水素材地址" --caller-agent=trae --json
```

### 5.3 发合并 reply（一条，5–15 分钟）

打开素材包 `03-待部署工程/platform-reply/合并reply一条.md`，复制其中的代码块，把 `__ICON_URL__` 替换为 `.tmp/icon-512.png` 的转存地址，然后整段作为一条 `reply` 发送（放后台或把超时调到最大；命令工具不支持后台时用高超时）：

```bash
interest-card-cli reply "<替换 __ICON_URL__ 后的整段文字>" --json
```

- 超时/中断**不要重发原消息**，过几分钟发 md 里的「只问结果」那句；`CARD_AGENT_BUSY` 就再等几分钟重发询问。
- 拿到返回 JSON 后逐项核对：
  - `background.url` → 写入 `feed-card.json` 的 `CardBackgroundUrl`（原样）
  - `background.baseColor` → 写入 `PrimaryColor`（原样，**不要自己估色值**）
  - `bgm.url` → 写入 `BgMusicUrl`（原样）
  - `basicInfo.appIcon / searchAlias / searchTag` 读回值必须与拟稿一致（`searchAlias`: 情绪汽水 / 心情汽水 / 情绪解压 / 情绪调饮 / 心情小店；`searchTag`: 酿一瓶情绪汽水 / 为心情选风味 / 摇出情绪特调 / 搭配今日配料 / 解锁汽水回甘签）。
- 某项失败：只把失败项按同一模板再合成一条 reply 补发一次（配乐两次失败则按工程内 `bgm-catalog.json` 选一条 `url` 原样兜底并告诉创作者；背景图/基础信息失败则停下告知，不要反复重发）。

### 5.4 写回 feed-card.json → 清理 `upload-assets/` → push → verify

1. 填好 `CardBackgroundUrl`、`PrimaryColor`、`BgMusicUrl`（保持 `BgmConfig` 与其它字段）。
2. 删除工程根 `upload-assets/` 目录（`rm -rf upload-assets`）。
3. 清理 `.tmp/` 中本次临时文件（`rm -rf .tmp/*`）。
4. 打开平台返回的背景图 URL 看一眼：上方完整横图、往下平滑过渡到主色、无硬切线；发脏或跳色要回阶段 5 第 1 步换图重做，不要在本地修图。
5. 执行：

   ```bash
   interest-card-cli push --message "写入背景图配乐与信息" --caller-agent=trae --json
   interest-card-cli verify --json
   ```

   `ok:false` 就按 `error.details.stdout/stderr/hint` 改业务代码，改完 push 再 verify，不要跳过、不要改脚本绕过。仍异常再加 `--full`：

   ```bash
   interest-card-cli verify --full --json
   ```

### 5.5 平台隐私声明（V2 保存海报到相册必需）

V2 的「做成海报 → 保存到相册」调用 `saveImageToPhotosAlbum`，属于隐私接口。部署 `push` 前/后在创作者中心（或按工程内最新 skill 给出的入口）完成：

1. **用户隐私保护指引**补充「保存图片到相册」用途，说明文案可用：「用于保存你主动生成的情绪汽水票根海报，不读取、不上传你的其他照片」。
2. **相册权限说明**：保存时若系统询问相册权限，用户拒绝后要能从结果页再次点「做成海报 → 保存到相册」重试。
3. **隐私授权弹窗**：代码已按官方示例接入 `onNeedPrivacyAuthorization` + `Button openType="agreePrivacyAuthorization"`（`id="soda-privacy-agree"`）；用户点「同意并继续」后原保存请求会自动继续，点「暂不授权」会走失败分支并给出提示。
4. **错误码对照**（页面已转成用户可读提示，真机验收时逐项核对）：
   - `112079`：平台隐私声明未补充「保存图片到相册」能力 → 去补充隐私指引后重试；
   - `112080`：未完成隐私授权 → 同意弹窗后重试；
   - `112090`：恢复小程序授权后重试；
   - `112089`：引导用户在系统设置里允许访问相册；
   - `112001` / `112003` / `112099`：检查路径与文件可读性，重试；
   - 用户取消：提示「已取消保存，可随时再存一次」。
5. **基础库**：Canvas V2 `toDataURL` 最低基础库 1.78.0；若沙箱 / 真机基础库过低，先按工程内 skill 处理，不要退回 Canvas V1 或自造接口。
6. **分享配置**：`src/pages/index/index.config.ts` 已设置 `enableShareAppMessage: true`；`index.tsx` 使用 `@open-dy/vibecoding-sdk-taro/ui/button` 的 `Button openType="share"` 与 `useShareAppMessage`（`targetType: 2`，带 `mood`、`recipe` 参数）。覆盖文件后确认这两处仍在，不要改成 `@tarojs/components` 的 Button。

## 阶段 6 · 截图验收 + 审美评审（必须真看图）

按工程内 `douyin-interest-card-browser` / CLI 帮助执行（常用命令如下）：

```bash
interest-card-cli browser open --shot card
interest-card-cli browser shot --area face --name face
interest-card-cli browser open --page landing --shot landing
interest-card-cli browser shot --full --name landing-full
interest-card-cli browser read console --level error
```

- 用回执里 `artifacts[].path` 的本地绝对路径把 PNG 打开逐张看（只看回执不算）。
- 整张卡应看到宿主壳（顶部标题「把心情酿成汽水」+ 宿主入口）和画完的卡面；卡面里不应出现「初始兴趣卡」、模板加载文案、白屏、占位图。
- 依次检查关键状态并截图：切一枚心情胶囊 → 截图；进落地页 → 选 2 种配料 → 点「摇一摇开酿」→ 等约 1.2s → 截图结果页（可用 `browser act click --target text:<文字> --expect stable --shot <名字>`，必要时 `browser run --steps steps.json`）。注意名称较长时用 `browser read map` 找可点目标。
- **V2 + V3 额外验收（必须逐项做并截图）**：
  1. 结果页编号为 `NO.YYYYMMDD-{数字}`（日期为当天）+「今日限定」，配料胶囊与所选一致（不出现无标签比例条）。
  2. 顶部计数条：首次为「已酿 0 瓶 / 今日 0 瓶 / 图鉴 0 / 8」；普通出杯后变为 1/1/1，图鉴对应普通瓶型变亮并显示「已点亮」（第二行 4 个带「冬」印章的限定瓶默认灰显）。
  3. 点「做成海报」：海报弹层内出现 750×1200 票根海报（右上「今日特调 · 票根」、杯名、矢量瓶、编号、chips、两条指标、回甘签、页脚「仅供娱乐」）；点「保存到相册」验证成功提示（工作台模拟器可能走下载，按回执确认）；分别测试「暂不授权」→ 提示可重试，以及「同意并继续」→ 保存成功。
  4. 点「复制分享文案」出现复制成功提示；点「分享给朋友」能唤起分享面板（真机 / 模拟器按能力为准），分享卡片的落地页路径带 `mood` 与 `recipe`。
  5. 点「再摇一瓶」：表单预选随机心情 + 2–3 配料、播放摇瓶动画后自动出结果，计数 +1。
  6. 点「自己再调一瓶」回到表单且已选 0/3；点汽水墙某条「照这瓶调 →」带回同款心情与配料，摇出的杯名与墙上完全一致。
  7. 关闭并重新进入落地页 / 刷新预览：已酿、今日、图鉴、我的新作仍在（本地档案 `emotion_soda_shop_v2`）。
  8. 逐项核对控制台无 error；保存海报的 `console.warn/error` 只在模拟拒绝/失败时出现。
  9. **V3 卡面**：截中档 370×442 与小档 343×300；确认眉题「今日特调 · 点心情换一杯」与 `.soda-special` 小标（如「今日特调 · 橘子日落」）清晰、不换行溢出，切四心情时小标随基底切换；卡面仍只有四枚胶囊可点 + 唯一 CTA。
  10. **V3 12 配料**：落地页配料区应有 12 项、6 行，其中初雪 / 围巾 / 热可可 / 壁炉 4 项带「冬日」小标，下方有「冬日彩蛋：同时加入 3 种带『冬日』标记的配料，点亮限定款图鉴」提示；选满 3 种后锁定其余 9 项；截图确认小屏不拥挤。
  11. **V3 冬日限定**：点汽水墙带「· 冬日限定」的预置瓶（推荐《初雪与围巾的海盐气泡》或《壁炉与热可可的姜汁烟花》）→「照这瓶调 →」→ 摇一摇 → 结果页应出现「冬日限定 · 隐藏配方达成」徽章、印章「NO.YYYYMMDD-xxx 冬日限定」；统计条变为累计 +1 且「图鉴 x / 8」只对新增限定格 +1；图鉴第二行对应限定瓶变亮；汽水墙「我的新作」标签为「我的新作 · 冬日限定」。截图结果页、图鉴、汽水墙。
  12. **V3 限定海报/分享**：限定结果点「做成海报」，弹层标题为「冬日特调 · 票根海报」，海报右上「冬日特调 · 票根」、印章「冬日限定」、页脚日期标「冬日限定」，可保存；复制分享文案标题带「（冬日限定）」；分享链接含冬日配料 id 时对方打开能预选配料。
  13. 重新进入落地页 / 刷新预览：确认普通与限定点亮数、`limitedAtlas`、我的新作限定标签仍保留；若模拟器里已有旧版档案，确认打开不报错、图鉴按 x / 8 显示。
  14. **V3.1 汽水墙筛选**：汽水墙顶部应出现「全部 / 我的新作 / 冬日限定」三个胶囊标签且默认选中「全部」；切「冬日限定」只剩 2 条预置（含 2 条「· 冬日限定」）且瓶数变「2 瓶」；未酿新作时切「我的新作」显示空态「还没有符合条件的汽水」和「0 瓶」；从「冬日限定」筛选项点一条「照这瓶调 →」→ 摇一摇 → 再切「冬日限定」应变为 3 条（新增「我的新作 · 冬日限定」），切「我的新作」只剩自己的 1 条，「全部」为 9 条；刷新后档案保留且筛选回到默认「全部」。截图筛选三态。
- 全部截完执行 `interest-card-cli browser close`。
- 审美评审 7 项（主视觉 / 主题氛围 / 背景利用 / 层次与质感 / 文字处理 / 交互反馈 / 记忆点），每项 1–5 分，每项先写图上证据；任一项 <4 分则按意见改代码或补素材，push 后从阶段 6 重截重评（最多 3 轮）。最后一轮评分表写进交付回复。
- 有问题只改本地代码/`feed-card.json`，不要 `reply` 让平台 Agent 改视觉。

## 阶段 7 · 封面（个人页作品必做）→ 最终 push

代码已 push 且 verify 通过后，发一条只做封面的 reply：

```bash
interest-card-cli reply "这张个人页作品的代码已同步到沙箱；先只读核对 opencard/dist-tt/app.json（存在时也核对 opencard/dist/app.json）里 meta.cardType 为 post，不是就停下说明原因；再为这张作品制作、看图并保存封面；不要改任何代码、配置或 feed/ 文件。" --json
```

完成后 `interest-card-cli push --json` 同步回本地，确认平台没有改业务代码；再 `interest-card-cli verify --json` 通过。封面未做成要如实说明「代码已完成，封面未就绪」及原因。

## 阶段 8 · 发布（网页端）与提审

1. 读当前发布资料：`interest-card-cli publish config --json`（如需调整名称/简介，用 `publish config --name/--summary --json`，名称 ≤20 字符（中文计 2）、简介 ≤120 字）。
2. 提交前预检：

   ```bash
   interest-card-cli publish check --json
   ```

   逐项看 `data.checks` 的 `key/ok/message`：重点确认 `work_adapted`、`local_synced`、`code_version`、`app_config`、`feed_card`、`feed_assets`、`app_name`、`summary`、`app_icon`、`in_flight` 均通过；`publish_channel` 固定 `ok:false` 属正常（统一走网页端发布）。全部通过时 `data.readyForWeb: true`。
3. 把 `data.projectUrl` 和代码版本号 `data.codeVersion` 原样交给创作者，在创作者中心网页端完成**个人页作品发布**（含封面确认、可见范围配置）。
4. 网页端提交后查审核进度：

   ```bash
   interest-card-cli review status --json
   ```

   等结果可用 `review status --watch --json`（超时/中断就稍后再查）。被驳回时把 `audit.scenes`、`audit.baseIssues`、`failDetail` 原因原样转述，按原因在本地修复后重新走阶段 5.4→8；**不要猜驳回原因**，也不要在未获创作者明确同意时撤回。
5. 上线后取分享二维码：

   ```bash
   interest-card-cli publish share --json
   ```

   把 `data.qrImagePath`（PNG 绝对路径）发给创作者，说明「使用抖音 App 扫描二维码」；`data.link` 只能在抖音 App 内打开，不要当网页链接发。
6. 运营数据（可选）：

   ```bash
   interest-card-cli data metrics --range 7d --json
   ```

## 阶段 9 · 社区征集发帖

按素材包 `04-发布物料/社区帖-草稿.md` 发帖，附线上二维码 / 试玩截图 / 创作过程截图；提交前核对活动任务书要求的字段（作品名称、体验入口/二维码、创作过程、TRAE 使用说明）。

---

## 给 TRAE 的硬性提醒（易错点）

- 只对创作者说「兴趣卡」「兴趣卡落地页」，不说 opencard/Taro/小程序等实现词。
- 所有产物地址只能来自 `transfer-file` 或平台 reply；**禁止**编 https 地址、写本地路径、`data:` 或示例 URL。
- 不要改 `scripts/` 下的打包/校验脚本，不要手改 `package.json`/锁文件加依赖，不要本地 `pnpm install/dev/build`；依赖问题一律 `interest-card-cli deps ...`。
- 不要新建 `opencard/src/app.ts`，不要在 `opencard/` 新增页面/路由、不要用 `@media`/Tailwind/SVG/`<img>`/`<div>`；OpenCard 只允许点击事件、`__lynx_timing_flag="__lynx_timing_actual_fmp"` 全工程只能有 1 处（`.widget-body`）。
- 落地页 Tailwind 不得出现固定 px 任意值（如 `w-[340px]`、`text-[14px]`）；`src/constants/soda.ts` 中动态颜色/尺寸用内联 style 是允许的（主题色 token / 动态几何）。
- 卡面 CTA 是整张卡**唯一**落地页入口，不要给其它元素加跳转。
- 结算数值、文案、四个心情名、12 种配料（含 4 种冬日配料）、1144 组合口径、冬日限定规则（3 种全为冬日配料）、杯名公式与编号口径不要擅自改动；如需调整视觉，只动 CSS 并重走 verify + 截图评审。
- 落地页带 `openType` 的原生能力按钮（「分享给朋友」「同意并继续」）必须从 `@open-dy/vibecoding-sdk-taro/ui/button` 导入 `Button`，不要用 `@tarojs/components` 的 Button；海报只用 Canvas V2 `type="2d"` + `toDataURL`（最低基础库 1.78.0），不要使用 Canvas V1 接口或自行拼接远程海报。
- 本地档案键固定为 `emotion_soda_shop_v2`，不要改名或写入假计数；V3 只在该档案内新增 `limitedAtlas` 字段，`normalizeArchive` 必须继续兼容旧档案；卡面不显示动态计数是刻意设计（避免竞品那种卡面/落地页数字对不上），不要给卡面加计数。