# 对话内容宽度调节（Conversation width）

[![GitHub](https://img.shields.io/badge/GitHub-chendefan%2Fdsh--conversation--typography-24292f?logo=github)](https://github.com/chendefan/dsh-conversation-typography)

> Adjust how wide conversation content appears in DeepSeek Harness.

调节 DeepSeek 对话内容的显示宽度。

## 安装

在 DSH 的 **Plugins** 页选择添加插件，填入本仓库地址：

```
https://github.com/chendefan/dsh-conversation-typography
```

也可以在支持 `plugin_manager` 的环境中用 `install_bundle` 安装同一地址。安装后无需重启；如果页面已经打开，刷新一次页面以加载新的客户端模块。

## 使用

安装并启用插件后，打开 **Plugins** 页中的 **对话排版美化**，页面里只有一个“对话宽度设置”：

- **跟随 DSH 默认**（不勾选“自定义对话内容宽度”）：使用 DSH 自适应的默认宽度，内置的宽度拖动手柄照常可用。
- **自定义对话内容宽度**：勾选后可拖动滑块，将宽度设为 640–1600 px。自定义宽度会覆盖并暂时隐藏内置的宽度拖动手柄；取消勾选即可恢复默认自适应宽度和手柄。实际宽度仍会随窗口宽度自动收缩。
- 修改后点击 **保存** 生效；**恢复默认** 清除本插件的宽度覆盖；关闭插件后宽度调整停止生效。
- 宽度设置只影响对话内容区域。

## 兼容性

面向 DSH `0.3.x` 编写（清单声明 `^0.3.0-rc.1`）。宽度设置使用 DSH 插件配置表单（`plugins.bundle.config`）与 `configForms` 服务。

若未来版本调整了这些入口，宽度设置可能不再生效（关闭插件即可完全恢复）。
