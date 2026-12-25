# 对话排版美化（Conversation typography）

[![GitHub](https://img.shields.io/badge/GitHub-chendefan%2Fdsh--conversation--typography-24292f?logo=github)](https://github.com/chendefan/dsh-conversation-typography)

> Refines how assistant replies read in DeepSeek Harness: a comfortable font stack and line height, a clearer heading hierarchy, calmer quotes and tables, and lighter inline code. The only configurable setting is the conversation content width; no other settings are exposed. Typography styling stays automatic and follows the active light/dark theme, DSH font settings, and content font size.

让 DeepSeek 对话中助手回复的排版更耐读：更从容的字体与行高、清晰的标题层级、舒适的段落间距，以及更克制的引用、表格和代码样式。插件只提供一个可调设置：**对话内容宽度**（没有其他设置项）；其余排版样式自动生效，并跟随 DSH 的浅色/深色主题、字体与内容字号设置。

## 安装

在 DSH 的 **Plugins** 页选择添加插件，填入本仓库地址：

```
https://github.com/chendefan/dsh-conversation-typography
```

也可以在支持 `plugin_manager` 的环境中用 `install_bundle` 安装同一地址。安装后无需重启；如果页面已经打开，刷新一次页面以加载新的客户端模块。

## 使用

安装并启用插件后，打开 **Plugins** 页中的 **对话排版美化**，页面里只有一个“对话宽度设置”（没有字体、字号、行距等其他设置项）：

- **跟随 DSH 默认**（不勾选“自定义对话内容宽度”）：使用 DSH 自适应的默认宽度，内置的宽度拖动手柄照常可用。
- **自定义对话内容宽度**：勾选后可拖动滑块，将宽度设为 640–1600 px。自定义宽度会覆盖并暂时隐藏内置的宽度拖动手柄；取消勾选即可恢复默认自适应宽度和手柄。实际宽度仍会随窗口宽度自动收缩。
- 修改后点击 **保存** 生效；**恢复默认** 清除本插件的宽度覆盖；关闭插件则恢复 DSH 默认排版。

## 作用范围

以下排版样式均为内置默认值，自动生效，不是可调设置项；插件唯一的可调设置是对话内容宽度。

- 自动美化只作用于对话流中助手回复正文的 Markdown（段落、标题、列表、引用、表格、行内代码与代码块、链接、分隔线）。
- 宽度设置只影响对话内容区域，不作用于推理过程的紧凑排版、工具详情、用户消息、侧栏、输入框或插件页。
- 只使用 DSH 主题变量（`--dsw-alias-*`）和宿主公开的字体/字号变量，自动适配浅色与深色主题。

## 兼容性

面向 DSH `0.3.x` 编写（清单声明 `^0.3.0-rc.1`）。宽度设置使用 DSH 插件配置表单（`plugins.bundle.config`）与 `configForms` 服务；正文样式通过 DSH 对话流现有的数据属性与 Markdown 样式入口生效。若未来版本调整了这些入口，插件可能不再覆盖到正文或设置面板（关闭插件即可完全恢复）。
