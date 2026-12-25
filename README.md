# 对话排版美化（Conversation typography）

[![GitHub](https://img.shields.io/badge/GitHub-chendefan%2Fdsh--conversation--typography-24292f?logo=github)](https://github.com/chendefan/dsh-conversation-typography)

> Refines how assistant replies read in DeepSeek Harness: a comfortable font stack and line height, a clearer heading hierarchy, calmer quotes and tables, and lighter inline code. A settings panel on the Plugins page lets you adjust the font, body size, spacing, and conversation content width. Follows the active light/dark theme and DSH font settings.

让 DeepSeek 对话中助手回复的排版更耐读：更从容的字体与行高、清晰的标题层级、舒适的段落间距，以及更克制的引用、表格和代码样式。字体、字号、间距与对话内容宽度都可以在插件页手动调节。

## 安装

在 DSH 的 **Plugins** 页选择添加插件，填入本仓库地址：

```
https://github.com/chendefan/dsh-conversation-typography
```

也可以在支持 `plugin_manager` 的环境中用 `install_bundle` 安装同一地址。安装后无需重启。

## 使用

安装并启用插件后，打开 **Plugins** 页中的 **对话排版美化**，页面里会出现“排版设置”面板：

| 设置项 | 默认值 | 说明 |
| --- | --- | --- |
| 字体来源 | 跟随 DSH 字体设置 | 可选“跟随 DSH 字体设置”“内置优化字体栈”或“自定义字体栈” |
| 自定义字体栈 | 空 | 逗号分隔的字体名，仅在“自定义字体栈”时生效；留空时回退到内置字体栈 |
| 正文字号 | 跟随 DSH | 勾选“自定义正文字号”后可设为 10–22 px；不勾选时跟随 DSH 设置中的“内容字号” |
| 行高 | `1.76` | 范围 1.3–2.2，无单位倍数 |
| 字距 | `0.006 em` | 范围 -0.02–0.06 em |
| 段落间距 | `1.15 em` | 范围 0.5–2.2 em，同时作用于列表与图片段落间距 |
| 对话内容宽度 | 跟随 DSH 默认 | 勾选“自定义对话内容宽度”后可设为 640–1600 px |

修改后点击 **保存** 生效；点击 **恢复默认** 会清除本插件的设置覆盖；关闭插件会完全恢复 DSH 默认排版。

关于对话宽度：

- 不勾选“自定义对话内容宽度”时，使用 DSH 自适应的默认宽度，内置的宽度拖动手柄照常可用。
- 勾选后，自定义宽度会覆盖内置宽度设置，并暂时隐藏宽度拖动手柄；取消勾选即可恢复自适应宽度和手柄。
- 自定义宽度的可设范围为 640–1600 px，下限与 DSH 内置宽度拖动的下限一致。
- 实际宽度会随窗口宽度自动收缩，窄窗口中不会超出可用空间。

## 作用范围

- 只作用于对话流中助手回复正文的 Markdown（段落、标题、列表、引用、表格、行内代码与代码块、链接、分隔线）。
- 不影响推理过程的紧凑排版、工具详情、用户消息、侧栏、输入框、插件页或其他非对话区域。
- 只使用 DSH 主题变量（`--dsw-alias-*`）和现有的字体/字号设置，自动适配浅色与深色主题，并跟随设置中的自定义字体与内容字号。

## 手动 CSS 覆盖（可选）

除插件页设置外，仍可以覆盖以下 CSS 变量；它们优先于插件页中的对应设置。

| 变量 | 默认值 | 作用 |
| --- | --- | --- |
| `--dsh-conv-typo-font` | 未设置 | 强制回复正文的字体栈，优先级最高 |
| `--dsh-conv-typo-leading` | 未设置 | 覆盖行高（使用插件页设置或默认 `1.76`） |
| `--dsh-conv-typo-tracking` | 未设置 | 覆盖字距（使用插件页设置或默认 `0.006em`） |
| `--dsh-conv-typo-gap` | 未设置 | 覆盖段落间距（使用插件页设置或默认 `1.15em`） |

内置字体栈：西文优先 Inter、SF Pro、Segoe UI，中文优先苹方、鸿蒙黑体、MiSans、思源黑体、微软雅黑，并以系统无衬线字体兜底。

## 兼容性

面向 DSH `0.3.x` 编写（清单声明 `^0.3.0-rc.1`）。设置面板使用 DSH 插件配置表单（`plugins.bundle.config`）与 `configForms` 服务；正文样式通过 DSH 对话流现有的数据属性与 Markdown 样式入口生效。若未来版本调整了这些入口，插件可能不再覆盖到正文或设置面板（关闭插件即可完全恢复）。
