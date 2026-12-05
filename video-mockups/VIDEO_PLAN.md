# CHI for All：视频侧重方案（按评分权重排序）

> 此文件保留早期方案和素材说明。当前 3:00 成片的时间轴和录屏安排见 [三分钟制作脚本](remotion/BRIEF.md#5-三分钟拍摄与剪辑脚本)。

## 一、最有优势的点

评分权重：UX 25% · Novelty 25% · Inclusion 25% · Relevance 15% · Tech 10%

| # | 优势 | 拿分项 | 为什么强 |
|---|---|---|---|
| ★1 | **无障碍需求会驱动整个 app**：入门时选一次，之后 Program、Map、My、Recommended、FAQ 都会跟着变（例如冲突标"!"、需要的设施打勾、步行时间自动加长） | Inclusion + Novelty + UX，**一项同时拿三份** | 大部分会议 app 只做到"有一个无障碍页面"。把需求当成个性化信号用在全站，是你们独有的叙事 |
| ★2 | **默认走无障碍路线的地图**：经电梯 B 走，B 拥挤时有电梯 A 备选；标出安静房间、哺乳室、祈祷室；拥挤度用图标加文字表示 | Inclusion + Relevance | 直接对应 CHI 现场"赶场、找房间、需要喘口气"的真实痛点 |
| ★3 | **一键显示预设**（5 个预设、4 种字体，含 OpenDyslexic）**加 16 种语言和 RTL** | Inclusion + UX | 画面对比强，几秒钟就能看懂 |
| 4 | **Ask CHI 回答带来源卡片** | Novelty | 有亮点，但线上是 Demo mode，所以只做中等篇幅，并如实说明 |
| 5 | **隐私：无账号、只用 localStorage、不向任何第三方发请求、开源** | Tech + 数据保护门槛 | 只占 10%，但能顺带证明数据保护门槛已经满足，用 20 秒讲完 |

**取舍**：People、Awards、Classic 列表只在画面里一闪而过，不配解说。省下的时间全部给 ★1 和 ★2。

## 二、5 分钟时间轴（目标 4:40）

主线人物：**Mei**，第一次来 CHI 的博士生，需要无障碍路线和低感官刺激的环境，同时需要字幕。

| 时间 | 段落 | 样机画面（scenes/） | 屏幕录像要录的操作 | 时长占比 |
|---|---|---|---|---|
| 0:00–0:20 | 开场：CHI 有几千人，需求各不一样 | `01-hero` | — | 7% |
| 0:20–1:35 | **★1 Tell it once** | `02-tell-it-once` | 在 Welcome 勾选需求 → Program 卡片上的图标变黑 → 点开 Tangible Futures 看到"!" → 点 Add，**录下弹出的冲突提示** → My 里换场时间变长 | **27%** |
| 1:35–2:35 | **★2 Step-free by default** | `03-step-free` | 从 My 点 "Show on Map" → 规划 116 到 211 的路线 → 切换电梯 A/B → 找安静房间 M219 | **21%** |
| 2:35–3:25 | **★3 Read it your way 和多语言** | `04-read-your-way` 和 `05-languages` | 依次点 5 个预设 → 切到中文 → 切到阿拉伯语看 RTL；加 8 秒 VoiceOver 或纯键盘操作 | 18% |
| 3:25–4:00 | Ask CHI | `06-ask-chi` | 问"Which AI session today is step-free and quiet?" → 点来源卡片跳到地图 | 12% |
| 4:00–4:25 | 隐私和技术 | `07-private` | 打开 DevTools 的 Network 面板，展示没有第三方请求（可选） | 9% |
| 4:25–4:40 | 收尾和网址 | `08-end` | — | 5% |

讲 ★1、★2、★3 的时间约占 66%，对应 Inclusion、UX、Novelty 这三个 25% 的评分项。

## 三、样机怎么用

- `scenes/*.png`：3840×2160 的整帧画面，每段开头放 2–3 秒作为章节标题卡，然后切到屏幕录像。
- `phones/*.png`：透明背景的单台手机，可以在剪辑软件（剪映、Premiere、Final Cut）里做推入、并排、缩放等动画。
- **录屏建议**：在 Chrome DevTools 里把设备设成 iPhone 14（390×844）来录，导出后放进同一款手机框里（把 `phones/` 里任意一张 PNG 当作遮罩/框，屏幕区域就是截图区域），这样录屏和静帧的外观一致。
- 重新生成：截图放在 `screens/`，运行 `node src/build.mjs`（需要 `npm i puppeteer-core` 和本机的 Chrome）。

## 四、让视频本身也无障碍（Inclusion 占 25%，评委会注意到）

1. 英文字幕做成 .srt，上传为 YouTube 隐藏式字幕（可开关），不烧进画面（CHI 视频规范要求如此）；画面底部约 15% 不放关键信息。
2. 旁白要描述画面上发生了什么："I tap High contrast — the whole app switches."
3. 每次点击时显示光标高亮，章节标题停留 ≥ 2 秒。
4. 如实说明：会议数据是虚构的，Ask CHI 线上是 Demo mode。
