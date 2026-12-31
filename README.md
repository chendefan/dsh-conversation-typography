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

![对话宽度设置面板：勾选“自定义对话内容宽度”，滑块显示 1000 px，底部有“保存”和“恢复默认”按钮](docs/width-settings.png)

1. 打开 **Plugins** 页，找到安装插件。
2. 在插件详情页找到 **对话宽度设置**。如果还没有保存过自定义宽度，默认不勾选“自定义对话内容宽度”，此时使用 DSH 自适应的默认宽度，内置的宽度拖动手柄照常可用。
3. 需要自定义宽度时，勾选 **自定义对话内容宽度**；拖动滑块（或聚焦滑块后用方向键微调），该行右侧会显示当前宽度的像素值，可设范围为 640–1600 px。
4. 点击 **保存**。状态栏会显示“正在保存…”；保存成功后显示“已保存”，宽度立即应用到对话内容区域。保存失败时会显示“保存失败，请重试”。
5. 保存前如果想撤销这次编辑，可点击在存在未保存修改时出现的 **放弃更改**。
6. 想恢复默认：取消勾选 **自定义对话内容宽度** 后点击 **保存**；或者直接点击 **恢复默认** 清除本插件保存的宽度覆盖。

使用说明：

- 自定义宽度会覆盖并暂时隐藏 DSH 内置的宽度拖动手柄；取消勾选“自定义对话内容宽度”或恢复默认后，内置拖动手柄和 DSH 原先保存的宽度偏好会恢复。
- 窗口变窄时，实际显示的对话内容宽度会随可用空间自动收缩；滑块设置的是希望使用的宽度值。
- 宽度设置只影响对话内容区域。
- 关闭或停用插件后，宽度调整停止生效。

## 兼容性

支持 DSH `>=0.3.0-rc.1 <0.5.0-0`（清单 `engines.dsh` 直接声明该范围）：从 `0.3.0-rc.1` 起的 `0.3` 系列到整个 `0.4` 系列（包含 `0.4.0-rc.1`），不含 `0.5`。宽度设置使用 DSH 插件配置表单（`plugins.bundle.config`）与 `configForms` 服务；在 `0.4.0-rc.1` 上已核对清单校验、设置表单、插槽注册与宽度相关的 DOM/CSS 入口。

若未来版本调整了这些入口，宽度设置可能不再生效（关闭插件即可完全恢复）。
