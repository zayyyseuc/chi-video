# CHI for All · 无人会议场景 SVG

8 个场景均为 1280 × 720、16:9 透明底 SVG。白色门板、屏幕和家具保留白色填充。线条、颗粒填充、文字和图标都在 SVG 内，可以直接编辑。

| 文件 | 场景 | 可单独控制的图层 |
| --- | --- | --- |
| `01-arrival-lobby.svg` | 会场入口与签到台 | 入口、招牌、排队柱、伸缩带、签到台、信息牌、证件 |
| `02-program-board.svg` | 会议日程与字幕提示 | 日程板、三张场次卡、CC 提示、无台阶路线说明 |
| `03-step-free-elevator.svg` | 无台阶路线与电梯 | 门框、轿厢、左右门板、楼层、呼叫按钮、导视、虚线路径 |
| `04-quiet-room.svg` | 安静室 | 门、标牌、椅子、灯、地毯、小桌、书、盆栽 |
| `05-access-facilities.svg` | 无障碍设施走廊 | 卫生间、祈祷室、哺乳室各自的门框、门板、标牌 |
| `06-captioned-session-hall.svg` | 讲座厅和字幕投影 | 舞台、投影幕、幻灯、CC 字幕条、讲台、话筒、六张空椅子 |
| `07-access-workstation.svg` | 显示设置与读屏工作台 | 笔记本、显示示意、RTL 示意、键盘、手机、声波 |
| `08-meetup-info-corner.svg` | 交流区与会议信息台 | 座椅、桌子、杯子、笔记本、信息台、People 和 Ask CHI 卡片 |

## 接入 Remotion

1. 把 `svg/` 复制到项目的 `public/chi-venue/svg/`。用 `staticFile('chi-venue/svg/03-step-free-elevator.svg')` 得到 URL，再读取 SVG 文本。异步加载时可使用 `useDelayRender()`。
2. 将文件作为内联 SVG 渲染。每个部件是一个带 `data-layer` 的 `<g>`。图层的 ID、父层、初始透明度和旋转中心在 `layer-manifest.json`。旋转中心使用 1280 × 720 画布坐标。
3. 根据帧数写入图层的 `transform` 或 `opacity`。整体移动可以操作父层；只动一个部件时用它的子层 ID。

下面的函数接收本素材包的电梯 SVG 文本和动画进度。两块门板在开口内滑动，后方轿厢会露出来。

```ts
export function poseElevator(svgText: string, progress: number): string {
  const svg = new DOMParser().parseFromString(svgText, 'image/svg+xml');
  const distance = Math.max(0, Math.min(1, progress)) * 145;
  svg.getElementById('chi03-door-left')?.setAttribute('transform', `translate(${-distance} 0)`);
  svg.getElementById('chi03-door-right')?.setAttribute('transform', `translate(${distance} 0)`);
  return new XMLSerializer().serializeToString(svg.documentElement);
}
```

- 字幕淡入可对 `chi06-captions` 写入 0 到 1 的 `opacity`。
- 切换工作台示意时，把 `chi07-rtl-preview` 设为 `opacity="1"`，把 `chi07-display-preview` 设为 `opacity="0"`。
- 日程板的时间和场次是动画用示意文字。画板保留可编辑英文文字，方便替换为最终视频使用的会议信息。
- 需要同屏放置同一场景的多个内联副本时，给每个副本的 ID 及其引用添加不同前缀。

[Remotion staticFile](https://www.remotion.dev/docs/staticfile) · [Remotion 异步加载](https://www.remotion.dev/docs/delay-render)
