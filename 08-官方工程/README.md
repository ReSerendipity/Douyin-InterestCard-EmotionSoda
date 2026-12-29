# 情绪汽水铺 · 官方兴趣卡工程工作区

《把心情酿成汽水》抖音兴趣卡的官方 CLI 工程目录（Taro + React 18 + TypeScript + pnpm 10.4.1），现作为 `Douyin-InterestCard-EmotionSoda` 仓库的 `08-官方工程/` 子目录维护；原独立仓库 `soda-shop` 已并入本仓并保留提交历史。

- 项目 ID：`card_7720960024587078435_ext`
- 代码版本：V16（commitId `fd88b4b210691a925cc11a037efb40f3a802bb68`）
- 上线状态：2026-12-19 21:20:23 提交发布（V1.0.0），2026-12-20 02:31:53 审核通过并上线（`shareable: true`）

## 目录结构

| 路径 | 说明 |
| --- | --- |
| `src/` | 落地页工程（`pages/index/`、`constants/soda.ts`、`utils/soda-export.ts`、`utils/soda-poster.ts` 等） |
| `opencard/` | 兴趣卡卡面工程（`src/pages/index/`、`card-data/`、`config/`） |
| `config/` | `card-routing.json`（路由与卡类型配置）、`index.ts` |
| `feed/` | 兴趣卡 Feed 配置：`custom-card-schema.json`、`feed-card.json` |
| `server/`、`closed-domain-server/` | 脚手架自带 NestJS 服务端子工程（当前未启用，`card-routing.json` 标记 serverFileEmpty / closedDomainServerFileEmpty） |
| `patches/` | pnpm patch 文件 |
| `scripts/` | `dev_run.sh`、`lint.sh`、`pack.sh`、`check-routes.js`、`validate-feed-card.js` |
| `types/` | 全局与抖音开放能力类型声明 |
| `DESIGN.md` | 设计说明（视觉方向、分区尺寸、配色与动效口径） |
| `project.config.json` / `project.tt.json` | 开发者工具项目配置（脚手架默认值 `microapp` / `touristappid` / `testAppId`） |

## 开发与校验

```powershell
pnpm install
pnpm dev            # scripts/dev_run.sh（bash）
pnpm dev:tt         # 抖音小程序端 dev
pnpm dev:h5         # H5 dev
pnpm lint           # vibecoding lint --target taro
pnpm verify         # vibecoding verify --target taro --auto-start --full
pnpm validate-feed-card
pnpm check-routes
pnpm build          # vibecoding build --target taro
pnpm build:tt       # 抖音小程序端构建
```

> 构建产物与本地缓存（`dist*/`、`node_modules/`、`.turbo/`、`.dycard/`、`.agents/` 等）已在 `.gitignore` 中排除。

## 与交付包 / 实测记录的关系

- `../`：同一仓库的交付包部分——《情绪汽水铺》策划方案、离线原型、`03-待部署工程/`（与 V16 对齐的源码与配置快照）、发布物料、执行报告与 V2/V3 优化说明。
- 竞品《今日情绪特调》2026-12-19 的逐帧实测记录已独立归档在 `ReSerendipity/Emotion-Special-Benchmark`（V2 优化依据）。
- 说明：`project.config.json` / `package.json` 中的 `microapp`、`兴趣卡落地页空项目` 属官方脚手架默认值，不代表作品名。

## 本地工具目录（不入库）

> 以下路径相对于 `08-官方工程/`，在工程目录内运行 CLI 时生成，不入库。

- `.agents/`：兴趣卡 CLI / Agent 技能缓存（约 11.7 MB，可重新安装）
- `.dycard/`：兴趣卡 CLI 运行产物（浏览器截图、调用记录、预览二维码；自带 `.gitignore` 全忽略）