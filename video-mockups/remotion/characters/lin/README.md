# CHI for All · Lin 分层 SVG

四张多角度场景板拆成了 16 个独立 SVG。每个文件保留原来的站姿、坐姿、视角和黑白颗粒笔触。

## 文件和图层

- `svg/` 里的每个文件是一个场景，编号 01–16。
- `layer-manifest.json` 记录每个场景的图层、唯一 ID 和旋转中心。旋转中心采用文件自身的 SVG 坐标。
- 场景使用统一的 `viewBox="-20 -20 764 591"`。背景透明，角色和道具上的白色区域保留白色填充。
- 人物整组是 `data-layer="lin"`。每个姿势按可见结构拆出 `lin-head`、`lin-torso`、手臂、前臂和腿。A / B 用来区分该场景内的两侧。被挡住的肢体按可见部分拆分。
- 手握的手机位于对应前臂组内，整段手臂旋转时会一起移动。路标、椅子、电脑、房门、提示符号和地线可分别操作。
- 这些素材适合点头、轻微挥手、视线方向切换、道具进出场等镜头。原画的遮挡部位只画了可见部分，大幅抬臂、转身或移开椅子后可能露出切口，需要补画。

## 在 Remotion 里控制某一层

把 `svg/` 复制到项目的 `public/chi-lin/svg/`。使用 `staticFile('chi-lin/svg/01-arrival.svg')` 取到文件 URL，再读取文本。作为内联 SVG 渲染时，就能修改内部的 `<g>`。只做整张缩放或位移时，也可以把它当图片使用。

以下函数接收一个素材包里的 SVG 文本，返回让头部围绕标注位置旋转的 SVG 文本。把传入角度换成根据 `useCurrentFrame()` 算出来的值，就可以逐帧生成动作。

```ts
export function poseLin(svgText: string, headDegrees: number): string {
  const doc = new DOMParser().parseFromString(svgText, 'image/svg+xml');
  const head = doc.querySelector('[data-layer="lin-head"]');

  if (head) {
    const x = head.getAttribute('data-pivot-x');
    const y = head.getAttribute('data-pivot-y');
    head.setAttribute('transform', `rotate(${headDegrees} ${x} ${y})`);
  }

  return new XMLSerializer().serializeToString(doc.documentElement);
}
```

读取文件时可以用 `useDelayRender()` 等待 SVG 文本加载。示例函数用于本包提供的 SVG 文件。 [Remotion staticFile 文档](https://www.remotion.dev/docs/staticfile) · [Remotion 异步加载文档](https://www.remotion.dev/docs/delay-render)
