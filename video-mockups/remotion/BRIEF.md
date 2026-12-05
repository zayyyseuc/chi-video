# CHI for All · 三分钟制作脚本（Lin 版）

- 成片：1920×1080，30 fps，**3:00 = 5400 帧**
- 主角：**Lin**，第一次来 CHI 的博士生。她的三项需求：**避开楼梯（无障碍路线）、低感官刺激、字幕**。素材见 `characters/lin/`（16 个分层场景 SVG + `layer-manifest.json`）。
- 结构参考 Notion《What is Notion Projects?》：Hook → Problem → Product intro → 功能 → 收尾口号 → CTA。节奏放慢：每次 UI 变化后至少停 1 秒。
- 机读版本：[`timeline.json`](timeline.json)。UI 截图与元素坐标：[`ui/`](ui)。
- **UI 用实机录屏**：`record/record.mjs`（Playwright）录下线上网站的真实操作，输出 `footage/<clip>.mp4` + 事件日志 `footage/<clip>.json`。手、涟漪、圈注和推近按日志里的时间和坐标制作。浮出的卡片优先从录屏对应帧裁切；`ui/` 提供静帧参考和元素坐标。网站更新后用 `cd record && npm run record` 重录。
- **会场环境**：`characters/venue/svg/` 里 8 个无人场景（大厅签到、日程板、无台阶电梯、安静室、无障碍设施走廊、字幕讲座厅、显示设置工作台、交流区信息台），和 Lin 同一画风。每个镜头用哪个、怎么摆，写在 `timeline.json` 每个镜头的 `venue` 字段里（已逐个渲染核对）。

---

## 0. 总 prompt（第一次让 AI 建项目时粘贴）

```text
在 video-mockups/remotion/project 新建 Remotion 4 项目（TypeScript，npx create-video@latest，blank 模板）。
画布 1920×1080，30fps，总时长 5400 帧，合成名 "CHIforAll"。
读取 ../timeline.json，用 <Series> 依次放 16 个镜头，保留原镜头编号，组件在 src/shots/Sxx.tsx。
素材：
- public/chi-lin/svg/ ← ../characters/lin/svg/*.svg；public/chi-lin/layer-manifest.json ← 同目录清单
- public/footage/ ← ../footage/*.mp4；src/footage/ ← ../footage/*.json（事件日志）
- public/chi-venue/svg/ ← ../characters/venue/svg/*.svg（会场背景，8 个，1280×720）
- public/ui/ ← ../ui/*.png；src/ui-coords.json ← ../ui/ui-coords.json
- public/fonts/ ← ../../src/Geist-Variable.woff2、GeistMono-Variable.woff2；画面批注和演示标签用 Helvetica
先实现 src/theme.ts 与 src/components/（BRIEF 第 1–4 节），再逐个实现镜头。
人物 SVG 以内联方式渲染（fetch staticFile 文本 + useDelayRender 等待），通过 data-layer 找组、用 data-pivot-x/y 做 rotate。
所有随机数用 remotion 的 random(seed)；动画只依赖 useCurrentFrame，逐帧可复现。
底部 162px 为字幕安全区，不放关键信息；四周 96px 为标题安全区。禁止每秒 >3 次的闪烁。
每个镜头最底层放 <VenueBackdrop {...shot.venue} box={该镜头 LinScene 的 box}/>，LinScene 隐藏 stage-ground（第 4.4 节）。
录屏用 <OffthreadVideo>；需要停住的地方用 remotion 的 <Freeze>；录屏里的事件时间 t（秒）换算成帧 = 片段起始帧 + round((t - 片段起点秒) * 30)，所有点击手、圈注、推近都按这个时间放，不要手写帧号。
开场复用皮影拼贴版 Opening（前 300 帧）。其余有人物与 UI 互动的镜头按第 4.7 节用同一场景坐标系做全景、推近操作和跟随卡片。
每完成一个镜头，在 Remotion Studio 截一帧检查。
```

---

## 1. 视觉风格

| 项 | 规定 |
|---|---|
| 背景 | 纸白 `#FAF8F3` + 3% 静止纸张颗粒 |
| 人物与道具 | Lin 素材包原样：黑色填充 + 颗粒笔触，白色区域保留白填充 |
| 我们自己画的线 | 圈注、箭头、窗口、手机框：`#111111`，3 px，圆头圆角，用 roughjs（固定 seed）生成，与 Lin 的手绘感一致 |
| 品牌色 | 亮绿 `#D8FE5C`：只用于高亮（荧光笔、勾选、点击涟漪）。一个画面最多一处大面积亮绿 |
| 辅助色 | 浅灰 `#E9E6DF`、中灰 `#6B6B6B`。不引入其他色相 |
| UI | 实机录屏（静帧处用截图），清晰，不加任何滤镜；放在手绘手机框里 |
| 会场环境 | `characters/venue` 的 8 个场景。有手机的镜头透明度 0.5–0.6，并在手机后面渐隐（遮罩 A/E）；开场、章节卡、结尾满强度。可选：整个镜头内缓慢平移 30–60 px |
| 字体 | 标题 Geist 700 72–96 px；常规标签 Geist 500 26–36 px；画面批注和演示标签用 Helvetica Bold，默认 42 px，按构图调整。字保持水平，亮绿可用于下划线或荧光底色 |
| 警示 / 正向 | 与 app 一致：黑圆白 "!"；亮绿圆黑勾 |

**线条颤动（boil）**：只作用在**我们画的线**上（feTurbulence + feDisplacementMap，scale 1.4，seed 每 4 帧换一次）。**Lin 和她的道具不加 boil**：颗粒笔触本身已经有手绘感，再加位移会发糊。

---

## 2. Lin 素材的使用规则（实测得出）

| 项 | 规则 |
|---|---|
| 场景 | 每个 SVG 是一个完整场景（人物 + 道具 + 小图标），`viewBox="-20 -20 764 591"`，背景透明 |
| 图层 | 用 `[data-layer="…"]` 选择。人物：`lin`（整体）、`lin-head`、`lin-torso`、`lin-arm-a/b`、`lin-forearm-a/b`、`lin-leg-a/b`；道具和图标见各镜头 |
| 旋转中心 | 读组上的 `data-pivot-x/y`（SVG 坐标）。已核对：头在脖子、手臂在肩、前臂在肘 |
| **安全角度** | `lin-head` **±12°**；`lin-arm-*` **±8°**；`lin-forearm-*` **±12°**。超出会露出白色切口（原画只画了可见部分）。组件里用 `clamp` 强制限制 |
| 表情 | 原始 SVG 的五官在头部复合路径内。S08 已把眼睛、眉毛和嘴从原轮廓分离为子层，用于眨眼、抬眉和微笑。其余姿势可通过切换场景表达明显的表情变化 |
| 姿势切换 | 不同场景之间用 `poseSwap`：8 帧交叉淡化 + 新姿势 6 px 下沉回弹。不要在两个姿势之间做插值 |
| 出场 | 填充图形不能一笔笔画出。用 `wipeIn`：矩形遮罩从下往上擦出，18 帧 |
| 手机 | `phone` 组在前臂里，跟随手臂。它只是小图标，没有屏幕；要展示 UI 时用 `phoneGrow`（见第 3 节） |
| 隐藏道具 | 每个场景的 `accents`、`effects`、`props` 等组可以单独隐藏，在某一拍再 `pop` 出来 |

---

## 2a. 表演设计（让 Lin 不呆板）

Lin 的关节只能小幅转动（实测：头 ±12°、上臂 ±8°、前臂 ±12°、腿 ±5°、躯干 ±2°），只靠转头会显得呆板。所以表演主要靠下面四件事，代码在 `project/src/acting.ts`：

1. **整个人动**（以脚底为轴，`LinScene` 的 `body`）：`walk` 弹跳走（每步上下 12 px + 前倾 2.5°，左右摇 ±1.5°，腿和手臂交替摆）；`plant` 停步（前倾 4° 回弹 + 落地压扁 3.5%）；`recoil` 受惊后退（3 帧内向反方向 16 px + 歪 3.5°，留 40%）；`hop` 吓一跳（压扁→拉长上跳 24 px→落地压扁）；缩小、摇摆、下沉表示情绪变低
2. **头部按关键帧动，不用正弦慢摆**：`keys(f, [[帧, 角度], …])`。快速转到位（3–6 帧）然后**停住**；重复同一个值就是停顿
3. **跟随动作**：手臂和身体跟着头晚 3–5 帧动（`lag(head, f, 3, 0.45)`），身体朝看的方向倾 0.18 倍
4. **换姿势**：大的情绪变化换一张 Lin 场景。**在压扁的那一帧硬切**（`LinActor` 的 `swap={1}`），不要慢慢交叉淡化，会出现两个重影。`LinActor` 自动让每张场景的脚落在同一点

开场用整张剪影平移和四窗遮挡。其余角色镜头用整身动作与局部关节配合；静止超过 2 秒时要有呼吸（躯干 ±1.2 px，头 ±1.2°）和一次小动作（点头、看向 UI、重心移动）；UI 变化时 Lin 先反应（看过去、前倾）再看下一拍。

| 镜头 | 姿势（Lin 场景） | 表演 |
|---|---|---|
| S01–S02 | `01-arrival` | 固定剪影从左侧平移入场。镜头向前推，四窗从四角进入，逐渐叠到 Lin 前面。 |
| S03 | `01-arrival` → `14-save-researcher` | 纸团飞走时她跟着看过去（头 +10），身体放松：缩小恢复到 1，压扁后硬切成拿手机微笑，再轻轻 `hop` 一下 |
| S04 | `14-save-researcher` | 走两步到左边（`walk` 短距离），停步；举起手机的瞬间大手机长出来；标题出现时点头 |
| S06 | `02-access-preferences` | 每勾一项，她的头点一下、身体小压扁；看到 "stays on your phone" 时轻松地向后靠（rot −2°）；Save 时点头两次 |
| S07 | `13-captioned-talk` | 坐着看投影，滚动时头随滚动方向小幅移动；图标填黑时向前探身（y +4、rot 1.5°） |
| S08 | `03-session-choice` | 坐姿抬腕带出手机实录，前倾扫读警示，短暂蓄力后按下。提示卡飞近时抬眼跟随，眉眼和肩膀放松，最后轻点头 |
| S10 | `07-transition-time` | 指着时钟：9 分钟出现时前臂用力一下（−10°）并带动整个人前倾 2°，然后回头看手机 |
| S12 | `05-elevator-route` | 选 Elevator A 时手机抬一下（前臂 −8°），点头 |
| S14 | `06-quiet-room` | 坐着闭眼；呼吸周期放慢到 96 帧、幅度加大（躯干 ±2.5 px）；肩膀下沉（y +3） |
| S16 | `11-keyboard` | 坐在工作台前，字变大时稍向后仰看清。 |
| S17 | `12-language-rtl` | 说话的手势：前臂 b 随每种语言上下摆一次；阿拉伯语翻转时整个人镜像一下（`mirror`，4 帧压扁转身） |
| S18 | `11-keyboard` | 几次真实 Tab 移动焦点；Enter 时给一次小幅前倾。 |
| S20 | `15-ask-chi` | 托腮思考：头左右慢慢歪（关键帧，每次停 1 秒）；答案出现时 `hop` 并抬头 |
| S21 | `14-save-researcher` | 把手机抱近（身体缩 0.98、rot −1°），图标被弹开时她向后仰一下 |
| S22 | `16-greet-attendee` | 走着挥手：`walk` 原地弹跳 + 前臂 b 挥动；对方点头回应 |

## 3. 动效词汇

| 名称 | 用途 | 参数 |
|---|---|---|
| `drawOn` | 我们画的线：圈、箭头、下划线、窗口框、路线 | `@remotion/paths` 的 `evolvePath`；18–24 帧；`Easing.bezier(0.65,0,0.35,1)` |
| `pop` | 小元素弹出：Lin 场景里的图标组、徽章、标签 | `spring({damping:12, stiffness:180, mass:0.6})`，scale 0→1，同组间隔 4 帧；**以组的 bbox 中心缩放** |
| `settle` | 大元素进出：手机、窗口、卡片 | `spring({damping:200})`，位移 120–240 px + opacity |
| `wipeIn` | Lin 场景出场 | 遮罩自下而上，18 帧 |
| `poseSwap` | 换场景/换表情 | 8 帧交叉淡化 + 新姿势 y 6→0 |
| `nod` | 点头 | `lin-head` 0→8°→0，12 帧，可重复 |
| `look` | 转头看向某物 | `lin-head` 到 ±6–10°，`settle` |
| `wave` | 挥手 | `lin-forearm-b` 在 −10°~+10° 之间正弦摆动，周期 16 帧 |
| `breathe` | 待机 | `lin-torso`+`lin-head` 整体 y ±2 px，周期 72 帧（sin）；`lin-head` ±1.5° |
| `phoneGrow` | 从 Lin 手里的手机"长出"大手机 | 取 `phone` 组 pivot 在画面上的位置，手绘 `Phone` 从该点 scale 0.06→1 移到目标位置，`settle` 30 帧，同时 Lin 场景 opacity 1→0.9 |
| `push` | 推近 UI 某处 | scale 与 translate 插值，`Easing.bezier(0.33,0,0.2,1)`，24–36 帧，最大 2.2× |
| `lift` | 把 UI 中一块"撕"出来变成纸片卡 | 从截图裁出 coords 对应区域，`settle` 平移 + 2° 旋转 + 阴影 |
| `tap` | 手指点击 | 手绘点击手 `settle` 到目标 18 帧，按下 scale 0.92（4 帧），亮绿描边圆扩散 r 0→36、12 帧 |
| `crossState` | 同一 UI 的两个状态 | 截图交叉淡化 10 帧；版面一致时直切 |
| `kinetic` | 口号逐词出现 | 每词 `pop`，间隔 6 帧；关键词下 `drawOn` 亮绿荧光笔 |
| `squash` | Problem 段：窗口揉成纸团 | `interpolatePath`，12–18 帧 |

镜头之间：同章节直切或 `slide`（12 帧）；章节之间用章节卡。不用闪白。

---

## 4. 通用组件（src/components）

| 组件 | 职责 |
|---|---|
| `Paper` | 背景 + 颗粒 |
| `Boil` | 给子元素加线条颤动（只包我们画的线） |
| `LinScene` | props：`scene`（如 `'03-session-choice'`）、`box`（{x,y,h}：把整个 viewBox 放到画面哪里、多高）、`pose`（{head, armA, armB, foreA, foreB} 角度，自动 clamp 到安全范围）、`hide`（要隐藏的 data-layer 列表）、`popAt`（{layer: frame}，某组在第几帧 `pop`）、`enter`（'wipe' / 'none'） |
| `useLinPoint(scene, layer, box)` | 返回某组 pivot 在画面上的坐标（给 `phoneGrow`、批注箭头用） |
| `LinToken` | 从 `01-arrival` 的 `lin-head` 组裁出圆形小头像（白底黑描边），用于地图路线 |
| `Phone` | 手绘手机框（圆角 56，线宽 3），内放 `Screen` |
| `Browser` | 手绘浏览器窗口（Problem 段） |
| `Screen` | 显示录屏或截图。props：`clip`（录屏名）+ `segments`（见 4.3），或 `state`（截图名）；`zoom` 关键帧 |
| `FootageEvents` | 读 `src/footage/<clip>.json`，给出每个事件的画面帧号和 390×844 坐标；`HandPointer`、`Doodle`、`push` 都从这里取位置 |
| `VenueBackdrop` | 会场背景。直接吃 `timeline.json` 的 `shot.venue` 对象 `{venue, off, floor, dim, mask, venue_hide}` 加该镜头 LinScene 的 `box`。算法（已用静帧验证）：`ls = box.h/591`；`vs = 1.44·ls`；Lin 脚底 `feetY = box.y + (feet+20)·ls`（feet 见 4.4）；背景 `left = -off·vs`、`top = feetY - floor·vs`、宽高 `1280·vs × 720·vs`；`opacity = dim`；`mask` 为 A 时 `linear-gradient(to right, black 950px, transparent 1120px)`、E 时 560→780px（按画面坐标）；`venue_hide` 里的 data-layer 设 `display:none`。另有 `popAt`（{layer: frame}）让背景里的部件弹出，`pan`（px，默认 0）做慢速平移 |
| `HandPointer` | 手绘点击手 + 涟漪 |
| `Doodle` | `circle / arrow-curve / arrow-straight / underline / check / bang / strike`，roughjs 生成 + `drawOn` |
| `Annotation` | Helvetica 画面批注，可配亮绿高亮和手绘箭头 |
| `LiftCard` | 从截图裁一块浮起 |
| `KineticLine` | 逐词口号 |
| `ChapterCard` | 章节标题 + 下划线 `drawOn` + 一个小尺寸 Lin 场景 |
| `SplitCompare` | 两台手机并排 + 标签 |
| `RouteTrail` | 地图截图上的路线 `drawOn` + `LinToken` 沿路径移动 |
| `ThoughtBubble` | 思考气泡 |

### 4.1 UI 素材与坐标
- 截图 `ui/<state>.png`：1170×2532（390×844 的 3 倍）。
- **点击、圈注、放大位置一律读 `ui/ui-coords.json`**：`coords[state][key]` = `{x,y,w,h,cx,cy}`，单位是 390×844 的逻辑像素。不要手写坐标。标了 `approx` 的是目测值，预览时微调。
- 可用 state：`welcomeStart, welcomeNeeds0–3, program, programScrolled, playful, playfulAdded, recommended, myMoveMei, myMoveNone, routeTop, route, handoffs, mapM2, display, larger, easyReading, highContrast, calm, chinese, arabic, faq, askOpen, askAnswer, myPlan`。
- 截图里的用户名目前是 "Mei"（截图脚本的测试数据）。重跑 `ui/states.mjs` 前把脚本里的 `name:'Mei'` 改成 `'Lin'`。

### 4.2 版面基准
- **构图 A（并肩）**：`LinScene` 的 `box = {x:40, y:150, h:780}`（Lin 在左 40%）；`Phone` 高 820，中心 (1320, **480**)，即顶边 y≈70。垂直居中（y=540）会让底部导航落进字幕区，已实测。高 840–860 的手机同样顶边对齐 y≈60。
- **构图 E（对比）**：手机中心 y=520（高 740）。
- 构图 E 的人物：`LinScene` 放左下 `box={x:0,y:420,h:560}`，两台 `Phone` 高 740，中心 x=1000 和 1520。
- 手机底部导航不得低于 y=918。

---

### 4.3 实机录屏与镜头的对应

手机录屏为 1170×2532、30 fps，事件坐标使用 390×844 逻辑像素。电脑录屏使用各自 JSON 中的尺寸和坐标。事件日志字段：`tap {t,x,y,w,h,label}`、`type {t,t1,text}`、`scroll {t,t1,from,to}`、`key {t,key}`、`mark {t,label}`。

| 镜头 | 录屏片段（秒） | 关键事件 | 会场背景 |
|---|---|---|---|
| S01–S03 | — | — | `01-arrival-lobby` |
| S04 | **手机 + 电脑**：左侧 `program` 保留一次真实向上滚动；右侧 `dProgram` 使用录屏稳定帧，浏览器框从右滑入 | scroll | 白纸揭开后的浅纸底 |
| S06 | `welcome` 前三步跳剪；`needsStep` 后保留三次真实勾选 | needsStep、stepFree、lowSensory、captions、optionalLine、finish | `08-meetup-info-corner` |
| S07 | `program` 全段，结尾 `<Freeze>` | scroll | `06-captioned-session-hall` |
| S08 | `playful` 实录；用 `flags` 的坐标标出警示、裁出两个重点标签；真实点击后从 `toast` 的位置抬出提示卡 | flags、addButton、toast | `08-meetup-info-corner` |
| S10 | **电脑**：`dMyNone` 与 `dMyLin` 叠在同一个浏览器里，在 mark `moveText` 处用竖向擦除（wipe）从 6 min 切到 9 min | moveText（有 rect）、directions | `05-access-facilities` |
| S12 | `route` 全段；楼层图出现（第二个 scroll 结束）后 `<Freeze>` 叠 `RouteTrail` | elevatorA、elevatorB | `03-step-free-elevator` |
| S14 | `mapM2` | mark `m219` | `04-quiet-room` |
| S16 | **电脑**：`dDisplay` 开头至高对比度结果 | displayButton、presetLarger、presetContrast | `07-access-workstation` |
| S17 | **电脑**：`dLang` 实录切换 English → 简体中文 → العربية，整页翻成从右到左 | languageButton、langZh、mark languageButton2、langAr | `07-access-workstation` |
| S18 | **电脑**：`dKeyboard` 尾段（真实 Tab 焦点框和 Enter） | key Tab、Enter | `07-access-workstation` |
| S20 | `ask` 实录；在 `answer` 后的稳定帧停住，从 `ui/ui-coords.json` 的 `askAnswer.sourceCards[0]` 取裁切位置 | askLauncher、askInput、type、Enter、answer、sourceCard | `08-meetup-info-corner` |
| S21 | `myPlan` | scroll | `01-arrival-lobby` |
| S22 | — | — | `01-arrival-lobby` |

**时长不一致时**：录屏比镜头短 → 在对应 mark 处 `<Freeze>` 补足（不要放慢播放速度，打字和滚动会变假）；录屏比镜头长 → 用 `startFrom`/`endAt` 裁掉头尾的空白。
**手的位置**：`HandPointer` 在 tap 事件前 18 帧开始移动，第 t 帧按下；录屏里每次点击前已经留了 0.7 秒静止画面。

### 4.4 Lin 与会场合成

- 有会场背景时，LinScene **一律隐藏 `stage-ground`**（地面线由会场提供），并隐藏 `shot.venue.lin_hide_extra` 里的图层
- Lin 各场景脚底在 viewBox 中的 y（含 -20 偏移前）：01:523 · 02:522 · 03:523 · 04:522 · 05:527 · 06:515 · 07:502 · 08:507 · 09:515 · 10:514 · 11:514 · 12:515 · 13:516 · 14:518 · 15:512 · 16:512
- 会场背景里也带英文标牌（"CHI FOR ALL"、"REGISTRATION"、"QUIET ROOM"、"STEP-FREE"…），这些是画进 SVG 的可编辑文字，不需要另外渲染
- 被隐藏的 Lin 道具在节拍里由会场图层代替：S01–S02 的 `signpost` → 会场 `entry-sign`/`information-placard`；S12 的 `elevator-indicators`/`elevator-buttons` → 会场 `level-indicator`/`call-button-panel`；S14 的 `quiet-room-door` → 会场 `quiet-room-door` + `quiet-room-sign`
- 会场能动的部件可以给镜头加小动作：电梯门 `door-left`/`door-right` 左右滑开（各 145 单位，见 venue/README.md）、讲座厅 `captions` 淡入、工作台 `display-preview` ↔ `rtl-preview` 切换

### 4.5 手机还是电脑

原则：**在会场里移动、边走边看的时刻用手机**；**坐下来规划、调设置、读长内容的时刻用电脑**。Lin 的姿势也要配合：拿手机的场景配手机画面，坐在电脑前的场景配浏览器。

| 端 | 镜头 | 理由 |
|---|---|---|
| 手机 | S06–S08、S12、S14、S20–S21 | 入门设置、看场次、冲突提醒、路线、安静室都发生在会场里，Lin 手里拿着手机 |
| 电脑 | S10、S16、S17、S18 | 前一晚规划换场时间（Lin 07 场景就在笔记本前）；显示设置、语言切换、键盘操作在大屏上整页变化更明显，键盘操作本来就属于电脑 |
| 两端 | S04 | 产品亮相时浏览器和手机同框，说明是响应式的同一个网站 |

版面：手机用构图 A；电脑用构图 D（浏览器 x=690、y=80、宽 1180，Lin 缩到左下 `box={x:-60,y:440,h:560}`，会场背景在 x=560→700 渐隐）。S16 的 Lin 场景改成 `11-keyboard`（她坐在电脑前），会场是 `07-access-workstation`，隐藏会场的桌子、笔记本、键盘、空椅子。

### 4.6 录屏上的动效（已实现，可直接复用）

`fx-demo/` 用真实录屏演示 S08 手机冲突提醒和 [S16 电脑显示设置](fx-demo/out/demo-s16-desktop.mp4)。通用组件在 `fx-demo/src/fx/`。S08 的人物、会场和界面联动采用第 4.7 节的样片。

所有动效都由录屏的事件日志自动驱动，不用手写帧号：

| 动效 | 怎么来的 | 组件 / 参数 |
|---|---|---|
| **自动镜头**（推近、跟随、拉远） | 相邻 2.4 秒内的点击和带 rect 的 mark 合成一个焦点；提前 0.7 秒推近，停 1.6 秒后拉远；两个焦点靠得近时直接平移，不先拉远。手机最多 1.6–1.7×，电脑最多 2.1–2.2× | `FootageScreen camera={{maxZoom, gap, endAt}}`；`endAt` 指定何时拉回全景 |
| **手 / 光标** | 手机画手指，电脑画箭头光标；在每次点击前 16 帧沿弧线移过去，按下时缩小一下 | 自动 |
| **点击涟漪** | 亮绿圆环 + 黑描边，16 帧扩散消失 | 自动 |
| **手绘圈注** | mark 的每个 rect 外画一个 roughjs 椭圆，依次画出 | `circles={[{mark:'flags'}]}` |
| **聚光灯** | 除了 mark 的 rect，屏幕其余部分罩一层纸色半透明，rect 外描亮绿 | `spotlight={[{mark:'toast'}]}` |
| **撕下卡片** | 从录屏里裁出 mark 的 rect，冻结在那一帧，从屏幕上的位置飞到 Lin 身边并放大、旋转 −2° | `<LiftRect rect at from tx ty cam>`（`cam` 让起点和当时的镜头对齐） |
| **滚动倾斜** | 页面滚动时设备整体轻轻倾斜 ≤1.4° 再回正 | 自动 |
| **设备入场** | 从下方 180 px 弹入 | 自动（`start` 前 14 帧开始） |
| **按键键帽** | 每个 key 事件弹出一个键帽（Tab / esc / Enter），24 帧后消失 | `<KeyCaps>` |
| **点击标签** | 指定的点击发生时，在旁边出现 Helvetica 标签和亮绿高亮（如 "Larger text"） | `<TapLabels labels={{presetLarger:'Larger text'}}>` |
| **画面批注** | 水平排版的 Helvetica Bold，可带亮绿高亮和 roughjs 箭头 | `<Annotation>` |
| **Lin / 会场联动** | 按录屏事件时间弹出 Lin 场景里的图标、转头、点头 | `<Lin anim={{popAt, rotate}}>`，时间用 `START + fr(event.t)` |

其他镜头可以直接套用：S06 在 `optionalLine` 处聚光灯；S10 用 `moveText` 的 rect 做擦除对比和圈注；S12 用 `elevatorB` 的 rect 圈注再点 A；S13 用 `noStepFree` 聚光灯；S14 用 `m219` 推近；S17 每次切语言时用 `TapLabels` 显示 "简体中文" / "العربية"；S18 用 `KeyCaps` 显示 Tab；S20 在 `answer` 后用 `LiftRect` 把来源卡撕出来。

**同步已核对**：录屏里按钮变化发生在日志时间后 0–2 帧。录屏要放在 `<Sequence from={start}>` 里播放（`FootageScreen` 已处理），否则会整体提前。

### 4.7 人物、会场与 UI 的场景运镜

以 [S08 已确认的 11 秒样片](fx-demo/out/chi-for-all-s08-refined-11s-helvetica.mp4) 为动效基准。主合成在 [RefinedS08.tsx](fx-demo/src/shots/RefinedS08.tsx)，人物关节和表情在 [s08-acting.ts](fx-demo/src/shots/s08-acting.ts)。

1. **先建立人物与场景的关系。** 用全景交代 Lin 在会场里的位置。她先抬腕，放大的手机从手中手机的锚点沿弧线展开，接上真实录屏。起点跟随人物的动作。
2. **把注意力交给她正在看的东西。** Lin 前倾、扫读，虚拟摄影机用缩放加位移把整个场景推近。把会场、Lin、手机和浮出的卡片放进同一个相机容器，会场背景可有少量视差。手机内的裁切仅用于读清局部 UI，保留推近前后的空间关系。
3. **让点击、页面变化和卡片交接对位。** 用 Playwright 日志对齐抬腕、触点、真实按钮状态和提示出现。UI 标签和提示卡从录屏原矩形起步，以独立图层沿弧线抬出。提示卡飞向 Lin 时，镜头跟着卡片移回来，手机让出空间，Lin 抬眼跟随。
4. **在人物反应上落版。** 卡片落稳后，Lin 放松并轻点头，镜头停在能同时读到人物和提示的构图。动作之间留停顿，推近、弧线跟随和落定分别用缓动。用 `useCurrentFrame` 和事件日志驱动，正式镜头按旁白留足读屏时间。

S08 的运镜以 Lin 的动作和真实 UI 状态为节拍。参考 Notion 影片里人物的反应、镜头横移至 UI 和卡片抬起的三个段落。 [人物反应](https://launchscene.app/v/notion-what-is-notion-projects?t=1.75) · [横移至 UI](https://launchscene.app/v/notion-what-is-notion-projects?t=25.5) · [卡片抬起](https://launchscene.app/v/notion-what-is-notion-projects?t=37.6)

## 5. 三分钟拍摄与剪辑脚本

故事跟着第一次参加 CHI 的 Lin 走。她只选一次无障碍需求，日程和路线随后都给出相应信息，她自己决定怎么安排。

| 成片时间 | 时长 | 段落 | 画面任务 |
|---|---:|---|---|
| 0:00–0:21 | 21 秒 | 开场与产品亮相 | Lin 到场，四窗围拢，转折到 CHI for All。 |
| 0:21–1:06 | 45 秒 | 一次设置，按需提醒 | 勾选需求，Program 响应，完整演示一次加场次。 |
| 1:06–1:48 | 42 秒 | 换场与安静空间 | 先看到 6→9 分钟，再看电梯备选和安静室。 |
| 1:48–2:19 | 31 秒 | 按自己的方式阅读 | 显示、语言和键盘各保留一次实机演示。 |
| 2:19–2:38 | 19 秒 | 问答与来源 | 用一个问题演示答案、来源和演示模式。 |
| 2:38–3:00 | 22 秒 | 隐私与收尾 | 本地保存、开源、网址。 |

### 拍摄与剪辑表

沿用原镜头号方便查找素材。英文为录音稿，分句时间和中文见 [字幕与录音稿](../SUBTITLES.md)。

| 镜头 | 成片时间 | 画面与操作 | 英文旁白 |
|---|---|---|---|
| S01 · Lin 到达会场 | 0:00–0:04 | 复用皮影拼贴版。Lin 整张剪影从左侧平移入场，落位后保持姿势；镜头从全景推近，带出会场招牌和胸牌。 | At CHI, thousands of people share one schedule — |
| S02 · 同一份日程，不同需求 | 0:04–0:10 | 沿用同一版开场。日程从右上、楼梯从左上、噪声从左下、小字从右下入场。窗口放大并叠向画面中间，几乎遮住 Lin。 | — but not the same needs. Stairs, noise, tiny text: the schedule wasn't built for her. |
| S03 · 转折 | 0:10–0:13 | 承接四窗叠压的末帧，把窗口揉成纸团。纸团朝镜头放大，皱纹逐渐淡去，整幅画面变成白场。 | （揉纸声） |
| S04 · 产品亮相 | 0:13–0:21 | 0:13–0:15 白场中央出现“CHI for All”，用 Helvetica Regular 缓慢落定；0:15–0:17 白纸的上沿卷起并向下揭开。手机一露出就从左侧上移，页面同时开始真实滚动；网页露出时从右侧滑入。网页版用圆角线框并占满主要画面，两台设备无投影，同框停到 0:21。 | CHI for All is a conference companion. Your access needs shape what you see. |
| S06 · 一次设置需求 | 0:21–0:36 | 0:21–0:25 跳剪 welcome 的姓名、身份和兴趣；0:25–0:34 接 needsStep 后的实录，依次勾选无台阶路线、低感官刺激和实时字幕，推近 optionalLine；0:34–0:36 用 finish 接 Program。 | Lin is a PhD student at her first CHI. During setup, she chooses step-free routes, quieter spaces, and captions. Sharing these needs is optional. |
| S07 · Program 跟着 Lin 变 | 0:36–0:45 | 只跟一张 Program 场次卡。滚动后停在清楚的无障碍图标，推近已加重显示的图标和旁边的文字；用同一个手机构图切进 Playful Bodies。 | The program highlights the access details that matter to her. Each icon has a text label. |
| S08 · 冲突提醒，决定权留给 Lin | 0:45–1:06 | 0:45–0:49 抬腕展开 playful；0:49–0:55 推近 flags，标出警示并浮出两条真实标签；0:55–0:59 对齐 addButton，保留“In My plan”；0:59–1:03 提示卡沿弧线抬出，镜头跟回 Lin；1:03–1:06 将卡片与 Lin 同框停住。批注用 Helvetica Bold。 | Playful Bodies is loud, crowded, and has flashing lights. The app flags the conditions she asked to avoid. She can still add it to her plan. It gives her a heads-up. She still decides. |
| S10 · 换场时间从 6 到 9 分钟 | 1:06–1:17 | 在同一个电脑框里对齐 dMyNone / dMyLin 的 moveText。从 6 分钟擦到 9 分钟，停在“by elevator”。末尾点 directions，沿同一行程切入手机地图。 | Her plan gives her nine minutes between sessions, instead of six. That includes time to take the elevator. |
| S12 · 123 → 211，经电梯且有备选 | 1:17–1:38 | 1:17–1:22 定住 123 → 211 的起终点与默认 B；1:22–1:29 点 A，保留备选状态；1:29–1:35 延续实录里的切回 B 和滚动，沿 B 的两层楼图叠加路线；1:35–1:38 停在 211。 | From Room 123 to 211, her route goes through Elevator B. If B is busy, she can switch to Elevator A. She can see both floors before she sets off. |
| S14 · 在地图上找到安静房间 | 1:38–1:48 | 用 mapM2 的 m219 标出房间，镜头从地图标记移到会场的安静室门牌，落在 Lin 坐下休息的姿势。 | When Lin needs a break, the map shows a quiet room. She finds it in Room M219. |
| S16 · 调整文字和对比度 | 1:48–2:01 | 从 dDisplay 约 0.8 秒开始。打开面板，真实点击“大字号”和“高对比度”，分别停一下。最后停在整页高对比度，留出阅读时间。 | Lin opens the display panel. One click makes the text larger. Another switches the page to high contrast. |
| S17 · 语言切换和 RTL | 2:01–2:11 | 从 dLang 约 0.9 秒进入，在同一个电脑框内看 English → 简体中文 → العربية。阿拉伯语切换后保持整页构图，让从右到左的翻转可见。 | The interface comes in sixteen languages. In Arabic, the layout reads right to left. |
| S18 · 键盘操作 | 2:11–2:19 | 从 dKeyboard 约 2.3 秒进入，保留尾段真实 Tab 和 Enter。镜头对准移动的焦点框，键帽跟日志走，最后停一下显示激活结果。 | Tab moves the visible focus ring. Enter activates the focused item. |
| S20 · Ask CHI 和可核查的来源 | 2:19–2:38 | 2:19–2:26 ask 实录提问；2:26–2:32 停在答案并浮出一张 Room 来源卡；2:32–2:38 点真实 sourceCard，保留跳转结果。打开 Ask CHI 后一直显示“Demo mode on the public site”。 | Lin asks, “Which AI session today is step-free and quiet?” The answer links to the room. She can check the source herself. The public site runs in demo mode. |
| S21 · 浏览器本地与开源 | 2:38–2:48 | 用 myPlan 静帧配合手机外的线条，表示信息留在设备上。三条信息随旁白出现，镜头保持稳定。 | Her profile, plan, and settings stay in this browser. There’s no account, and the code is open source. |
| S22 · 收尾与网址 | 2:48–3:00 | 2:48–2:54 Lin 和参会者挥手，带出产品名与收尾句；2:54–3:00 固定最终 CTA，完整保留 6 秒。网址沿用原公开站点地址。 | CHI for All. Built for every attendee. Try it now. |

### 素材与剪辑取舍

- 开场 0:00–0:10 沿用皮影拼贴版。S03 从四角窗口叠压的构图接到白场，S04 揭纸后直接进入双端页面。 [开场样片](project/out/chi-for-all-opening-paper-10s.mp4) · [第二段样片](project/out/chi-for-all-010-020-paper-peel-rounded.mp4)
- 冲突提醒以确认过的 11 秒样片为动效参考，正式段落留 21 秒。电梯路线也留 21 秒。两个段落的关键画面各停 3 秒。 [S08 动效样片](fx-demo/out/chi-for-all-s08-refined-11s-helvetica.mp4)
- Welcome 前三步并入 S06。推荐、212 房间、独立章节卡和 FAQ 留作备用素材。显示段取大字号和高对比度，键盘段用现有实录。
- 手机与电脑都优先使用现有 Playwright 录屏。跳剪等待，点击、滚动和输入保持原速；读屏时间用真实画面停留来补。

---


## 6. 音频
- 旁白按三分钟版录音稿分句。开场可先复用试听旁白，其余句子按新时间轴录制，录完校准字幕。
- 音乐：沿用轻快木吉他或钢琴，旁白下方保持 −18 dB 以下，S03 转折可稍抬。
- 音效（可选，轻）：纸张、"啵"、点击、揉纸，≤ −20 dB。
- 字幕初稿按本时间轴生成，成片使用可开关字幕轨。 [英文 SRT](../captions_en.srt) · [中文 SRT](../captions_zh.srt)

## 7. 交付前检查
- [ ] 总长 3:00（5400 帧），结尾网址从 2:54 留到 3:00
- [ ] 每次 UI 变化后停 ≥ 1 秒；S08、S12、S16 的关键画面停 ≥ 3 秒
- [ ] 画面批注和演示标签使用 Helvetica，人物视线、相机焦点和 UI 状态变化对齐
- [ ] Lin 的旋转全部在安全范围内（头 ±12°、手臂 ±8°、前臂 ±12°），逐帧检查没有白色切口
- [ ] 底部 162 px 无关键信息
- [ ] 无每秒 > 3 次闪烁
- [ ] 网站定稿后重录全部录屏（`cd record && npm run record`），检查每个 clip 的 `error` 为空
- [ ] 每个镜头 Lin 的脚落在会场地面线上，会场标牌不在 Lin 头后、不被手机挡一半
- [ ] S18 的 Tab 焦点和 Enter 结果都来自键盘实录
- [ ] S20 出现 "Demo mode" 标签
- [ ] 截图换成最终版网站（重跑 `ui/states.mjs`，测试名已经是 Lin）
- [ ] 导出 H.264 MP4 1080p；YouTube Unlisted；上传 .srt
