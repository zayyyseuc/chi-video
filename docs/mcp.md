# 视频制作的 MCP 接入

录屏、合成和生成字幕均可在本机运行。需要查找参考片时连接 Launchscene。需要从 Figma 读取或维护人物、会场源设计时，再连接对应的 Figma 工具。

| 服务 | 用途 | 接入方式 |
| --- | --- | --- |
| Launchscene | 按镜头查参考片，分析片长、运镜、画面文字和声音节奏 | 远程 MCP，成员各自登录 |
| TalkToFigma | 从打开的 Figma 文件读取图层、选区和节点 | 本机 Bun、WebSocket、Figma 插件，同一频道 |
| Vibma | 接续已有的 Vibma 图层工作 | 本机 Node.js、隧道、Figma 开发插件 |

[Codex TOML 样例](../config/codex-mcp.example.toml)可按需合并到个人 `~/.codex/config.toml` 或信任的项目配置 `.codex/config.toml`。下面的 CLI 命令也可完成注册，选择一种方式即可。Figma 桥接在样例里默认关闭。OAuth 登录和可选 API 密钥由成员在本机管理。 [Codex MCP 文档](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)

## Launchscene

```bash
codex mcp add launchscene --url https://launchscene.app/api/mcp
codex mcp login launchscene
codex mcp list
```

在 Codex 中用 `search_videos` 查找整片，用 `search_scenes` 查找具体镜头，再用 `reference_brief` 取结构和时间点。可先搜索 “hand-drawn character reacts to a warning and camera pans to a UI card”，确认能返回镜头链接和时间戳。S08 现有的三个参考时间点已记录在[制作脚本第 4.7 节](../video-mockups/remotion/BRIEF.md#47-人物会场与-ui-的场景运镜)。 [Launchscene 接入与工具](https://launchscene.app/mcp)

## TalkToFigma

1. 安装 Bun，使 `bunx` 可从 Codex 的 PATH 找到。在 [TalkToFigma 上游仓库](https://github.com/grab/cursor-talk-to-figma-mcp)按说明启动 `bun socket`。
2. 在 Figma 打开项目文件，运行 [Cursor Talk to Figma 插件](https://www.figma.com/community/plugin/1485687494525374295/cursor-talk-to-figma-mcp-plugin)，记下当前会话频道。
3. 运行 `codex mcp add TalkToFigma -- bunx cursor-talk-to-figma-mcp@0.3.5`，在新会话用 `join_channel` 加入插件显示的同一频道。先运行 `get_document_info` 或 `get_selection` 核对打开的文件。

## Vibma

上游已停止活跃开发。已有 Vibma 流程的成员可复用对应版本的开发插件和本机隧道。 [Vibma 项目状态](https://github.com/ufira-ai/Vibma)

1. 从 [Vibma Releases](https://github.com/ufira-ai/Vibma/releases)取得插件，按 [npm 安装指南](https://github.com/ufira-ai/Vibma/blob/main/CARRYME.md)导入解包后的 `manifest.json`。
2. 在独立终端运行 `npx -y @ufira/vibma-tunnel@1.1.5`，在 Figma 插件里连接同一端口，默认是 `3055`。
3. 运行 `codex mcp add Vibma -- npx -y @ufira/vibma@1.1.5`。检查 Codex 能读取当前文件或选区。确实需要编辑时，在 MCP 启动参数中加 `--edit`。

导出后按[本机素材路径](workflow.md#素材与输出)摆放 SVG，并用人物与会场的图层清单核对 ID 和旋转中心。
