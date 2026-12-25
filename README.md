# 对话排版美化（Conversation typography）

[![GitHub](https://img.shields.io/badge/GitHub-chendefan%2Fdsh--conversation--typography-24292f?logo=github)](https://github.com/chendefan/dsh-conversation-typography)

> Refines how assistant replies read in DeepSeek Harness: a comfortable font stack and line height, a clearer heading hierarchy, calmer quotes and tables, and lighter inline code. Follows the active light/dark theme, font choice, and content font size.

让 DeepSeek 对话中助手回复的排版更耐读：更从容的字体与行高、清晰的标题层级、舒适的段落间距，以及更克制的引用、表格和代码样式。

## 安装

在 DSH 的 **Plugins** 页选择添加插件，填入本仓库地址：

```
https://github.com/chendefan/dsh-conversation-typography
```

也可以在支持 `plugin_manager` 的环境中用 `install_bundle` 安装同一地址。安装后无需重启。

## 作用范围

- 只作用于对话流中助手回复正文的 Markdown（段落、标题、列表、引用、表格、行内代码与代码块、链接、分隔线）。
- 不影响推理过程的紧凑排版、工具详情、用户消息、侧栏、输入框、插件页或其他非对话区域。
- 只使用 DSH 主题变量（`--dsw-alias-*`）和现有的字体/字号设置，自动适配浅色与深色主题，并跟随设置中的内容字号、代码字号和自定义字体。

## 使用

安装后在插件页启用即可，无需配置。关闭插件即恢复 DSH 默认排版。

如果希望微调，可覆盖以下 CSS 变量（例如通过自定义样式或浏览器扩展）。它们按“显式覆盖 → DSH 设置中的自定义字体 → 内置字体栈”的顺序生效：

| 变量 | 默认值 | 作用 |
| --- | --- | --- |
| `--dsh-conv-typo-font` | 未设置（回退到 DSH 字体设置，再回退到内置字体栈） | 覆盖回复正文字体栈 |
| `--dsh-conv-typo-leading` | `1.76` | 正文行高 |
| `--dsh-conv-typo-tracking` | `0.006em` | 正文字距 |
| `--dsh-conv-typo-gap` | `1.15em` | 段落与列表之间的间距 |

内置字体栈：西文优先 Inter、SF Pro、Segoe UI，中文优先苹方、鸿蒙黑体、MiSans、思源黑体、微软雅黑，并以系统无衬线字体兜底。

## 兼容性

面向 DSH `0.3.x` 编写（清单声明 `^0.3.0-rc.1`）。样式通过 DSH 对话流现有的数据属性与 Markdown 样式入口生效；若未来版本调整了这些入口，插件可能不再覆盖到正文（关闭即可完全恢复）。
