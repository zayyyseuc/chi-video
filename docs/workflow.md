# 本机制作流程

在仓库根目录运行下列命令。录屏和截图脚本沿用 macOS 上 Google Chrome 的默认安装路径，切换系统时需要调整脚本里的 `executablePath`。

| 工具 | 用途 |
| --- | --- |
| Node.js 22.12+ / npm | 安装录屏与合成依赖，运行 Node 脚本 |
| Google Chrome、Playwright、FFmpeg | 从公开演示站录制网页操作，生成 H.264 MP4 和配套事件 JSON |
| Remotion 4.0.548 | 预览和渲染逐帧动效，版本由项目锁文件约束 |
| Python 3 | 按时间轴生成两条字幕和录音稿 |
| Puppeteer Core（可选） | 重抓 UI 静帧和坐标，重做早期样机 |

工具文档 [Playwright](https://playwright.dev/docs/library) · [FFmpeg](https://ffmpeg.org/documentation.html) · [Remotion CLI](https://www.remotion.dev/docs/cli) · [Puppeteer Core](https://pptr.dev/guides/installation#puppeteer-core)

## 1. 录屏

```bash
npm --prefix video-mockups/remotion/record ci
npm --prefix video-mockups/remotion/record run record -- playful dDisplay
```

去掉最后的镜头名可重录所有片段。输出位于 `video-mockups/remotion/footage/`。重录前保留需要复用的录屏及其同名 JSON。重录后检查 `index.json` 中目标片段的 `error` 为 `null`，再抽看视频和事件坐标。 [CHI for All 演示站](https://huanggedv.github.io/CHI-Website-optimization-Accessibility-Award/chi_v2/)

## 素材与输出

Lin 和会场目录里的 SVG 与图层清单是制作时使用的原文件。渲染现有分段所用的录屏、静帧、字体和欢迎流程音轨也随仓库提供。

| 素材 | 路径 |
| --- | --- |
| Lin 的 16 个分层场景 | [SVG 与图层清单](../video-mockups/remotion/characters/lin/) |
| 参会者插画三组 | [分层 SVG 与 PNG](../video-mockups/remotion/characters/people/) |
| 淡灰线稿人群 | [原始 ZIP、11 张单人 SVG、4 张人群叠层和 3 张合成场景](../video-mockups/remotion/characters/people/crowd/) |
| 黑白人物和场景参考 | [3 张原始 PNG](../video-mockups/remotion/characters/people/references/) |
| 会场的 8 个分层场景 | [SVG 与图层清单](../video-mockups/remotion/characters/venue/) · [会场总览](../video-mockups/storyboard/venue-contact-sheet.jpg) |
| UI 截图和元素坐标 | [制作静帧和坐标](../video-mockups/remotion/ui/) · [早期网页截图](../video-mockups/screens/) |
| 样机与故事板 | [透明手机样机](../video-mockups/phones/) · [章节标题卡](../video-mockups/scenes/) · [故事板缩略图](../video-mockups/storyboard/img/) · [渲染预览帧](../video-mockups/storyboard/previews/) |
| Geist 和 Geist Mono 可变字体 | [字体文件](../video-mockups/src/) · [SIL Open Font License](../video-mockups/src/OFL-Geist.txt) |
| 网页操作录屏和事件日志 | [录屏与事件日志](../video-mockups/remotion/footage/)。备用录屏可按第 1 节重录 |
| 产品界面静帧和欢迎流程音轨 | [静帧](../video-mockups/remotion/project/public/footage/) · [音轨](../video-mockups/remotion/project/public/audio/) |
| 导出视频 | 各 Remotion 工程的 `out/` |

## 2. 预览与渲染片段

**动效样片。** Studio 启动时会从仓库同步 `playful`、`dDisplay` 两组录屏和日志，以及 SVG 和 Geist 字体。

```bash
cd video-mockups/remotion/fx-demo
npm ci
npm run studio
```

在另一个终端进入同一目录，运行下面命令复现 S08 和 S16 样片。

```bash
npm run assets
npx remotion render RefinedS08 out/chi-for-all-s08-refined-11s-helvetica.mp4
npx remotion render DemoS16 out/demo-s16-desktop.mp4
```

**主工程。** Studio 和渲染命令会把人物、会场、字体和录屏同步到 `public/`。从仓库根目录运行以下命令，Studio 会列出开场、设置、路线、问答和结尾等合成。

```bash
cd video-mockups/remotion/project
npm ci
npm run studio
```

在工程目录运行下列命令可列出所有合成，或按合成 ID 渲染指定片段。

```bash
npm run assets
npx remotion compositions
npm run render -- Opening out/chi-for-all-opening-paper-10s.mp4
npm run render -- WelcomeSetupExtended out/chi-for-all-020-035.mp4
npm run render -- ClosingExcerpt out/chi-for-all-170-180.mp4
```

## 3. 更新字幕与录音稿

实际录音结束后，先修改 `video-mockups/remotion/timeline.json` 中对应句子的起止帧。从仓库根目录运行：

```bash
cp video-mockups/remotion/timeline.json video-mockups/remotion/project/src/timeline.json
python3 video-mockups/src/gen_subs.py video-mockups/remotion/timeline.json video-mockups
```

检查中英文 SRT 的时间一致，字幕与声音对齐。按[制作脚本的交付清单](../video-mockups/remotion/BRIEF.md#7-交付前检查)核对。成片交付可开关的英文字幕，另附中文 SRT。

## 4. 重做截图和早期样机（可选）

```bash
cd video-mockups
npm install --no-save --no-package-lock puppeteer-core@26.0.0
node remotion/ui/states.mjs
```

截图脚本把 UI 静帧和坐标写入 `remotion/ui/`。重做早期样机时，在 `src/` 放好字体，从 `video-mockups/` 运行 `node src/build.mjs`，使用仓库已有的 `screens/` 截图生成两套样机图片。
