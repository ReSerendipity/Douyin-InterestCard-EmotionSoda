# 合并 reply（只发这一条，5–15 分钟，放后台或调大超时）

> 使用时机：工程已 `push`（且 `upload-assets/emo-soda-hero-16x9.jpg` 已在 pushed 列表里）、`.tmp/icon-512.png` 已用 `interest-card-cli transfer-file .tmp/icon-512.png --json` 转存拿到 https 地址。把下面 `__ICON_URL__` 替换成该地址后，整段原样发给 `interest-card-cli reply "<这一段>" --json`。
>
> 收到返回 JSON 后：`background.url` → `CardBackgroundUrl`，`background.baseColor` → `PrimaryColor`，`bgm.url` → `BgMusicUrl`；核对 `basicInfo.appIcon / searchAlias / searchTag` 与拟稿一致。

```text
这条消息里有几件互不相关的事，按编号各做一次。它们互不依赖，能同时调用工具就同时调用，不要一件做完再开始下一件。不要读或改项目代码和任何文件（包括 feed/feed-card.json），不要调用 done，不要启动或校验项目。
1. 兴趣卡背景图：按 design skill 的 widget.md「背景图四步」执行，第①步不要重新生图，直接用 /workspace/project/card-app/upload-assets/emo-soda-hero-16x9.jpg，从第②步取色做到第④步上传。
2. 配乐：按下面的配乐说明生成一首纯器乐，不要歌词，曲名用「深夜汽水铺」，只生成一次。配乐说明：Warm late-night city pop background loop, 84 BPM, F major, cozy midnight soda shop mood with soft sparkling textures. Instrumentation: mellow electric piano chords, round synth bass, gentle brushed drums, glassy vibraphone lead, faint vinyl crackle. Laid-back groove with soft shuffle, sparse rhythm, clean airy mix, wide stereo, moderate low energy. Target length 16 bars (about 45.7 seconds). Starts immediately on the downbeat with the main groove already in place. No fade in, no fade out, no intro build-up, no outro, no ending ritardando. Ends cleanly on the bar line for a seamless loop. Consistent energy throughout, no drops, no breakdowns, no risers, no impact hits, no sudden dynamic jumps, no long silence, no dramatic stops. Relaxed unhurried pace, sparse rhythmic density, long sustained notes, no 16th-note hi-hat rolls, no fast arpeggios, no double-time sections.
3. 基础信息：用 microapp_get_data_info 读取当前 AppID 的资料；用这个 https 地址作为 appIcon：__ICON_URL__；用 microapp_save_data_info 保存 appIcon 和下面两项，不要改写内容：
   searchAlias：["情绪汽水","心情汽水","情绪解压","情绪调饮","心情小店"]
   searchTag：["酿一瓶情绪汽水","为心情选风味","摇出情绪特调","搭配今日配料","解锁汽水回甘签"]
   保存后再读取一次。
全部做完后，最后只回复一段 JSON，不要别的说明。某一项失败就在该项写 "error" 和原因，不要编地址，也不要拿别的素材顶替：
{"background":{"url":"https://...","baseColor":"#RRGGBB"},"bgm":{"url":"https://...","title":"..."},"basicInfo":{"appIcon":"https://...","searchAlias":[...],"searchTag":[...]}}
```

## 之后本地要做的回填

1. `feed/feed-card.json`：填 `CardBackgroundUrl`、`PrimaryColor`、`BgMusicUrl`，并检查 `BgmConfig` 为 `{ "auto_play": true, "landing_behavior": "pause", "bgm_ducking_volume": 0.2 }`。
2. 删除工程内 `upload-assets/`。
3. `push` → `verify --full --json` → 截图验收。

## 如果超时或平台仍在跑

不要重发上面那条。过几分钟只发这一句：

```text
不要重做任何事，也不要调用工具，只把上一条消息里每一项的结果按约定的 JSON 列出来，没做完的项写 "error"。
```

返回 `CARD_AGENT_BUSY` 就再等几分钟重发这句询问；拿到 JSON 后只补没做成的项（按同一模板再合成一条 reply 补发一次）。配乐若两次都失败，用 `bgm-catalog.json` 里任意一条曲目 `url` 兜底并告诉创作者。