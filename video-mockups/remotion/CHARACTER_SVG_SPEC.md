> **已被替代（2026-12）**：视频改用 Lin 素材包（`characters/lin/`，16 个分层场景 SVG），用法见 `BRIEF.md` 第 2 节。本文件只在需要**重画**时参考。
> 如果以后想要更大的动作或表情，需要画师补：①头部拆出 `eyes-open/closed`、`mouth-*` 组（才能眨眼、换嘴形）；②手臂和前臂在关节处多画一段被遮住的部分（才能转超过 ±8°/±12°）；③线条改成 stroke 路径（才能 draw-on）。

# 人物 SVG 交付规范（给画师 / 给 Remotion）

> 目的：让 Remotion 能**单独驱动**人物的手臂、眼睛、嘴、轮椅轮子，并让线条能"一笔一笔画出来"（draw-on）。
> 一张"拍平"的 SVG（所有路径合成一个组、或者线条被扩展成填充）只能整体移动，做不出参考片里的动效。

## 1. 角色清单

| 文件名 | 角色 | 用在哪些镜头 |
|---|---|---|
| `mei.svg` | 主角 Mei：第一次来 CHI 的博士生，使用手动轮椅，戴降噪耳机（挂在脖子上） | 几乎全部 |
| `mei-token.svg` | Mei 的小头像（圆形，约 64×64 设计尺寸），用于在地图路线上移动 | S12 |
| `crowd.svg` | 3–5 个简化的路人剪影（只要外轮廓线） | S02 |
| `hand-pointer.svg` | 手绘的食指点击手（替代鼠标光标） | 所有点击 |
| `props.svg` | 道具集合：手机（空屏）、电梯图标、楼梯、喇叭、耳机、星星/火花、对话气泡、思考气泡、箭头 3 种、圆圈 2 种、下划线 | 多处 |

> 轮椅使用者的表现：轮椅是 Mei 的一部分，不是"问题"。不要画她被困、被同情的姿态；"Problem"段落里让**环境**（窗口、楼梯、噪音）出问题，而不是她。

## 2. 风格

- **单色线稿**：黑色描边 `#111111`，无渐变、无阴影。
- 允许的填充：纸白 `#FAF8F3`（遮挡用）、浅灰 `#E9E6DF`（衣服/头发的大块平涂）、品牌亮绿 `#D8FE5C`（**每个画面最多一处**，例如 Mei 的上衣条纹或耳机）。
- 线宽统一：**3 px @ 1080p 画布尺度**（人物整体高度约 520 px 时）。手和脸的细节可用 2 px。
- 线条**必须是 stroke 路径**，不要"轮廓化描边 / Outline stroke / Expand"，否则无法 draw-on。
- 端点和拐角：`stroke-linecap="round" stroke-linejoin="round"`。
- 手绘感来自略微不平整的线，不要用完美几何圆。

## 3. 图层与 id（最重要）

导出时保留 id（Figma：Export → SVG → 勾选 **Include "id" attribute**；Illustrator：图层名即 id，导出时 "Object IDs: Layer Names"）。

```
<svg id="mei" viewBox="0 0 600 800">
  <g id="wheelchair">
    <g id="wheel-back">  …  </g>   ← 圆心必须是 transform-origin，单独标注中心点
    <g id="wheel-front"> …  </g>
    <g id="chair-frame"> …  </g>
  </g>
  <g id="body">
    <g id="torso"> … </g>
    <g id="arm-left">                ← 以肩膀为旋转中心
      <g id="forearm-left"> … </g>   ← 以手肘为旋转中心
      <g id="hand-left-open"> … </g>
      <g id="hand-left-point" style="display:none"> … </g>
    </g>
    <g id="arm-right"> （同上，另加 hand-right-hold-phone） </g>
    <g id="head">                    ← 以脖子为旋转中心
      <g id="hair"> … </g>
      <g id="eyes-open"> … </g>
      <g id="eyes-closed" style="display:none"> … </g>   ← 眨眼
      <g id="mouth-neutral"> … </g>
      <g id="mouth-smile" style="display:none"> … </g>
      <g id="mouth-o" style="display:none"> … </g>       ← 惊讶/不知所措
      <g id="brows-worried" style="display:none"> … </g>
    </g>
    <g id="headphones"> … </g>
  </g>
  <g id="phone">                     ← 拿在右手里的手机
    <rect id="phone-screen" … />     ← 纯矩形，Remotion 会把 UI 截图/录屏放进这个矩形
  </g>
</svg>
```

**每个可旋转的组**请在交付说明里写出旋转中心坐标（或者在组里放一个 `<circle id="pivot-arm-left" r="0" cx=".." cy=".."/>`，Remotion 会读取它）。

## 4. 需要的姿态（用同一个文件里的组切换实现，不要画成多张图）

| 姿态 | 组合 | 用在 |
|---|---|---|
| neutral | 双手放在扶手上，eyes-open，mouth-neutral | 默认 |
| hold-phone | 右手 hand-right-hold-phone + phone 显示 | S01、S04、S05、S07 |
| overwhelmed | 双臂抬起挡在身前，brows-worried，mouth-o | S02、S03 |
| point | 一只手 hand-*-point，手臂抬到肩高 | 介绍 UI 时 |
| relieved | eyes-closed，mouth-smile，肩膀放松 | S03 结尾、S14 |
| thinking | 一只手托下巴 | S20 |
| wave | 右臂高举，hand-right-open | S22 |

## 5. 交付检查清单

- [ ] 一个角色 = 一个 SVG 文件，所有姿态零件都在里面
- [ ] id 与上面一致（英文、小写、连字符）
- [ ] 线条是 stroke，不是填充轮廓
- [ ] 每个可旋转组有中心点
- [ ] `viewBox` 从 0 0 开始，没有多余空白
- [ ] 文件里没有嵌入位图、没有文字（文字由 Remotion 渲染）
- [ ] 用浏览器直接打开 SVG，确认显示正常
