# CHI for All 视频制作

当前制作目标是 Lin 版三分钟演示视频，1920 × 1080、30 fps，共 16 个镜头和 5400 帧。

## 从哪里开始

| 要做的事 | 入口 |
| --- | --- |
| 分镜、构图、旁白和剪辑 | [三分钟制作脚本](video-mockups/remotion/BRIEF.md#5-三分钟拍摄与剪辑脚本) · [逐帧时间轴](video-mockups/remotion/timeline.json) |
| 录音和中英文字幕 | [录音稿](video-mockups/SUBTITLES.md) · [英文 SRT](video-mockups/captions_en.srt) · [中文 SRT](video-mockups/captions_zh.srt) |
| 查影片参考、连接 Figma | [MCP 接入与检查](docs/mcp.md) · [Codex 配置样例](config/codex-mcp.example.toml) |
| 重录网页、预览样片 | [制作工具与命令](docs/workflow.md) · [录屏说明](video-mockups/remotion/record/README.md) |
| 找人物、会场和图片素材 | [Lin 分层 SVG](video-mockups/remotion/characters/lin/) · [参会者素材](video-mockups/remotion/characters/people/) · [淡灰线稿人群](video-mockups/remotion/characters/people/crowd/) · [原始参考图](video-mockups/remotion/characters/people/references/) · [会场 SVG](video-mockups/remotion/characters/venue/) · [全部素材路径](docs/workflow.md#素材与输出) |

主 Remotion 工程包含从开场到结尾的分段合成和备用版本。克隆仓库后，按[制作流程](docs/workflow.md#2-预览与渲染片段)安装依赖即可逐段渲染。三分钟成片的拼接、全片音轨和字幕封装仍需在剪辑时完成。

## 小组协作

- 领镜头时用制作脚本里的编号，例如 `S08`。PR 里附受影响的镜头编号、时间范围和预览。
- 修改旁白或镜头时间后，同步时间轴和 Remotion 的时间轴副本。运行字幕生成器，把两条 SRT 和录音稿放在同一次提交里。
- 录屏与同名事件 JSON 一起更新。点击、镜头推近和圈注使用该次录屏的事件时间和坐标。

早期参考见[视频侧重方案](video-mockups/VIDEO_PLAN.md)、[4:46 故事板](video-mockups/storyboard/index.html)、[人物重画规范](video-mockups/remotion/CHARACTER_SVG_SPEC.md)和[会场素材需求](video-mockups/remotion/VENUE_ASSETS_SPEC.md)。
