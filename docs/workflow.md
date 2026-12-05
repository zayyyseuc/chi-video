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

图片随仓库提供。Lin 和会场目录里的 SVG 与图层清单是制作时使用的原文件。复用已剪好的版本时，从小组素材包取对应的录屏和音轨。

| 素材 | 路径 |
| --- | --- |
| Lin 的 16 个分层场景 | [SVG 与图层清单](../video-mockups/remotion/characters/lin/) |
| 参会者插画三组 | [分层 SVG 与 PNG](../video-mockups/remotion/characters/people/) |
| 会场的 8 个分层场景 | [SVG 与图层清单](../video-mockups/remotion/characters/venue/) · [会场总览](../video-mockups/storyboard/venue-contact-sheet.jpg) |
| UI 截图和元素坐标 | [制作静帧和坐标](../video-mockups/remotion/ui/) · [早期网页截图](../video-mockups/screens/) |
| 样机与故事板 | [透明手机样机](../video-mockups/phones/) · [章节标题卡](../video-mockups/scenes/) · [故事板缩略图](../video-mockups/storyboard/img/) · [渲染预览帧](../video-mockups/storyboard/previews/) |
| Geist 和 Geist Mono 可变字体 | `video-mockups/src/Geist-Variable.woff2`、`video-mockups/src/GeistMono-Variable.woff2`。可从 [Geist 字体发布页](https://github.com/vercel/geist-font/releases)获取并按此命名 |
| 网页操作录屏和事件日志 | `video-mockups/remotion/footage/` 下同名的 MP4 和 JSON |
| 导出视频 | 各 Remotion 工程的 `out/` |

## 2. 预览与渲染样片

**动效样片。** 准备 `playful`、`dDisplay` 两组录屏和日志，以及 Geist 字体。Studio 启动脚本会把这些文件和仓库提供的 SVG 复制到动效工程。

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

**开场工程。** 从仓库根目录进入 `video-mockups/remotion/project`，执行 `npm ci`。以下命令在工程目录运行，把仓库里的人物和会场源文件以及本机已准备好的字体、录屏复制到预览目录。

```bash
mkdir -p public/chi-lin/svg public/chi-venue/svg public/fonts public/footage
cp ../characters/lin/svg/*.svg public/chi-lin/svg/
cp ../characters/lin/layer-manifest.json public/chi-lin/
cp ../characters/venue/svg/*.svg public/chi-venue/svg/
cp ../../src/Geist-Variable.woff2 ../../src/GeistMono-Variable.woff2 public/fonts/
cp ../footage/playful.mp4 ../footage/program.mp4 public/footage/
```

仓库已提供 [三张产品登场静帧](../video-mockups/remotion/project/public/footage/)。界面更新后，可从 `program` 和 `dProgram` 录屏的开头及 `program` 滚动结束后用 FFmpeg 重新提取。

在工程目录运行 `npm run studio`。现有合成可用下列命令输出。

```bash
npm run render -- Opening out/chi-for-all-opening-paper-10s.mp4
npm run render -- OpeningNext out/chi-for-all-010-020-preview.mp4
npm run render -- S08Refined out/s08-refined.mp4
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
