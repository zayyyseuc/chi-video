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

以下路径相对于 `video-mockups/`。人物和会场 SVG 从小组共享的原素材包导入，复用已剪好的版本时也从小组素材包取对应的录屏和音轨。

| 素材 | 本机路径 |
| --- | --- |
| Lin 的 16 个分层 SVG | `remotion/characters/lin/svg/` |
| 会场的 8 个 SVG | `remotion/characters/venue/svg/` |
| Geist 和 Geist Mono 可变字体 | `src/Geist-Variable.woff2`、`src/GeistMono-Variable.woff2`。可从 [Geist 字体发布页](https://github.com/vercel/geist-font/releases)获取并按此命名 |
| 网页操作录屏和事件日志 | `remotion/footage/<clip>.mp4` 与 `remotion/footage/<clip>.json` |
| 早期故事板缩略图和网页截图 | `storyboard/img/`、`screens/`。HTML 故事板可在本机浏览器打开 |
| 导出视频 | 各 Remotion 工程的 `out/` |

## 2. 预览与渲染样片

**动效样片。** 准备 `playful`、`dDisplay` 两组录屏和日志以及上表的两套 SVG、Geist 字体。Studio 启动脚本会把素材复制到动效工程。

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

**开场工程。** 从仓库根目录进入 `video-mockups/remotion/project`，执行 `npm ci`。在此工程的 `public/` 下准备以下文件。若已有小组共享的 `project/public/`，可直接使用该目录中的对应文件。

- `chi-lin/svg/`、`chi-lin/layer-manifest.json` 接收人物包。
- `chi-venue/svg/` 接收会场包。
- `fonts/` 接收两个 WOFF2 文件。
- `footage/` 接收 `playful.mp4`、`program.mp4`，以及 `program-first.jpg`、`program-after-scroll.jpg`、`dProgram-first.jpg`。三张静帧可从 `program` 和 `dProgram` 录屏的开头及 `program` 滚动结束后用 FFmpeg 提取。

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

截图脚本把 UI 静帧和坐标写入 `remotion/ui/`。早期样机另用 `screens/` 下的对应截图和 `src/` 下的字体。备好文件并创建 `phones/` 与 `scenes/` 后，从 `video-mockups/` 运行 `node src/build.mjs`。
