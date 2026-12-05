# CHI for All · 淡灰线稿人群

人物线条用 #CACACA。这个值比参考色样中间区域的灰度 #C0C0C0 浅一档。头发与衣服的大块深色已转成轮廓，只保留能读出动作、衣服和道具的线。

- `figures/` 有 11 张单人 SVG。单人版默认只显示线，线条内外透明。需要白色遮挡时，将 `data-surface="paper"` 的透明度设为 1。
- `overlays/` 有一张通用步行人群板和三张 1280 × 720 会场人群层。
- `scenes-with-crowd/` 有三张已合成版本。人群板和会场版启用了独立的近白色遮挡形状，防止背后的人或道具线条穿透前面的人物。
- 人物保留上一版的大小、站位与原图层 ID。Remotion 内联 SVG 后，可用 `data-layer="background-crowd"` 调整整组，或按 `crowd-layers.json` 控制某一排和单人。
