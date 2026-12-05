# 实机录屏（Playwright）

```bash
cd video-mockups/remotion/record
npm ci                 # 第一次
npm run record         # 录全部片段
node record.mjs playful route   # 只重录某几段
```

- 用本机 Google Chrome 和 FFmpeg 录线上网站。移动端模拟 390×844、3 倍像素的触屏设备，桌面端为 1440×900、2 倍像素。
- 输出到 `../footage/`。每段包括 30 fps 的 `<clip>.mp4` 和记录点击、输入、滚动、按键的 `<clip>.json`。`index.json` 汇总录制状态。
- 每段开始前用 localStorage 设好 Lin 的资料和需求（welcome 那段除外，从空白开始）
- 某段的 `error` 不为空，说明网站结构变了，按报错改 `record.mjs` 里对应的 clip
- 节奏：每次点击前停 0.7 秒、后停 0.9 秒，方便 Remotion 画手和涟漪；需要更长的停顿在 Remotion 里用 `<Freeze>`
