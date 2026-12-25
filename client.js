/**
 * 对话排版美化 —— 浏览器侧。
 *
 * 只向页面注入一份作用域限定在对话流内的样式表：不修改 DOM 结构，
 * 不读取其他插件的样式，也不依赖 Harness 的 Client 包。样式只使用
 * 主题变量（--dsw-alias-*）以及宿主公开的字体/字号变量，因此会随
 * 浅色/深色主题和设置中的字体、内容字号自动变化。
 */
const STYLE_SOURCE = `
:root {
  --dsh-conv-typo-leading: 1.76;
  --dsh-conv-typo-tracking: 0.006em;
  --dsh-conv-typo-gap: 1.15em;
}

/*
 * 助手回复的 Markdown 正文（排除推理过程使用的紧凑排版）。
 * 字体优先级：插件可选的 --dsh-conv-typo-font 覆盖 > DSH 设置中的自定义字体 > 内置字体栈。
 */
[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) {
  font-family: var(--dsh-conv-typo-font, var(--dsh-font-family-text,
    "Inter", "SF Pro Text", -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC",
    "HarmonyOS Sans SC", "MiSans", "Noto Sans SC", "Source Han Sans SC", "Microsoft YaHei",
    "Helvetica Neue", Arial, sans-serif));
  font-size: var(--dsh-content-font-size, 14px);
  line-height: var(--dsh-conv-typo-leading);
  letter-spacing: var(--dsh-conv-typo-tracking);
  color: var(--dsw-alias-label-primary);
  font-kerning: normal;
  text-rendering: optimizeLegibility;
  /* 让宿主基于该变量的图片段落间距一起跟随新的段落节奏。 */
  --dsl-markdown-paragraph-gap: var(--dsh-conv-typo-gap);
}

/* 标题：更清楚的层级与更克制的节奏。 */
[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) :is(h1, h2, h3, h4, h5, h6) {
  font-family: inherit;
  color: var(--dsw-alias-label-primary);
  letter-spacing: -0.011em;
  text-wrap: balance;
}

[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) h1 {
  margin: 1.15em 0 0.46em;
  font-size: calc(23px + var(--dsh-content-font-delta, 0px));
  line-height: 1.32;
  font-weight: 700;
}

[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) h2 {
  margin: 1.2em 0 0.55em;
  padding-bottom: 0.32em;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  font-size: calc(19px + var(--dsh-content-font-delta, 0px));
  line-height: 1.38;
  font-weight: 600;
}

[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) h3 {
  margin: 1.2em 0 0.48em;
  font-size: calc(17px + var(--dsh-content-font-delta, 0px));
  line-height: 1.45;
  font-weight: 600;
}

[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) h4 {
  margin: 1.15em 0 0.4em;
  font-size: calc(15px + var(--dsh-content-font-delta, 0px));
  line-height: 1.5;
  font-weight: 600;
}

[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) :is(h5, h6) {
  margin: 1.05em 0 0.35em;
  font-size: 0.92em;
  line-height: 1.55;
  font-weight: 600;
  letter-spacing: 0.01em;
  color: var(--dsw-alias-label-secondary);
}

/* 段落与列表：放松块间距，收紧条目间距，保持缩进稳定。 */
[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) p {
  margin: var(--dsh-conv-typo-gap) 0;
}

[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) :is(ul, ol) {
  margin: var(--dsh-conv-typo-gap) 0;
  padding-left: 1.45em;
}

/* 保留嵌套有序列表的内联标记布局。 */
[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) :is(ul, ol) ol {
  list-style-position: inside;
  padding-left: 0;
}

[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) li {
  margin-top: 0.3em;
}

[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) li > p {
  margin: 0.36em 0;
}

[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) li > p:first-child {
  margin-top: 0;
}

[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) li > p:last-child {
  margin-bottom: 0;
}

[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) li > :is(ul, ol) {
  margin-top: 0.3em;
}

[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) li::marker {
  line-height: inherit;
  color: var(--dsw-alias-label-secondary);
}

/* 引用：柔和底色 + 品牌色竖线，层级低而不沉闷。 */
[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) blockquote {
  margin: 0.95em 0;
  padding: 0.62em 0.95em;
  border-left: 3px solid var(--dsw-alias-brand-primary);
  border-radius: 0 var(--dsw-radius-sm) var(--dsw-radius-sm) 0;
  background: var(--dsw-alias-bg-layer-2);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 6%, transparent);
  color: var(--dsw-alias-label-secondary);
}

[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) blockquote :is(p, ul, ol) {
  margin: 0.42em 0;
}

[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) blockquote > :first-child {
  margin-top: 0;
}

[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) blockquote > :last-child {
  margin-bottom: 0;
}

/* 分隔线 */
[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) hr {
  height: 1px;
  margin: 1.9em 0;
  background: var(--dsw-alias-border-l1);
}

/* 行内代码：去边框、收窄留白，保留主题底色。 */
[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) :not(pre) > code {
  padding: 0.08em 0.42em;
  border-color: transparent;
  border-radius: 6px;
}

/* 代码块：与正文呼应的圆角与细边框。 */
[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) .md-code-block {
  --dsl-code-block-border-radius: var(--dsw-radius-md);
  box-sizing: border-box;
  border: 1px solid var(--dsw-alias-border-l1);
}

/* 表格：独立边框、浅色表头、均匀的内边距。 */
[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) table {
  border-collapse: separate;
  border-spacing: 0;
  border: 1px solid var(--dsw-alias-border-l1);
}

[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) :is(th, td) {
  padding: 0.58em 0.85em;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  font-family: inherit;
  font-size: 0.93em;
  line-height: 1.55;
}

[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) th {
  background: var(--dsw-alias-bg-layer-2);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 4%, var(--dsw-alias-bg-base));
  color: var(--dsw-alias-label-secondary);
  font-weight: 600;
}

[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) tr:last-child > td {
  border-bottom: 0;
}

[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) :is(th, td):first-child {
  padding-left: 0.85em;
}

[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) :is(th, td):last-child {
  padding-right: 0.85em;
}

/* 链接：常态下也有清晰但不过分的下划线。 */
[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) a {
  color: var(--dsw-alias-link);
  text-decoration-line: underline;
  text-decoration-color: color-mix(in srgb, currentColor 34%, transparent);
  text-decoration-thickness: 1px;
  text-underline-offset: 2.5px;
  transition: text-decoration-color 0.15s ease;
}

[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) a:hover,
[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) a:focus-visible {
  text-decoration-color: currentColor;
}

@media (prefers-reduced-motion: reduce) {
  [data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) a {
    transition: none;
  }
}
`

/** 在当前页面挂载一份样式表，并返回移除它的清理函数。 */
function installStyle() {
  if (typeof document === 'undefined') return () => {}
  const style = document.createElement('style')
  style.setAttribute('data-dsh-plugin', '@local/dsh-conversation-typography')
  style.textContent = STYLE_SOURCE
  document.head.appendChild(style)
  return () => style.remove()
}

window.__ModuleLoader__.load({
  id: '@local/dsh-conversation-typography',
  factory() {
    return {
      inject: [],
      apply(ctx) {
        ctx.effect(() => installStyle(), 'conversation-typography: stylesheet')
      },
    }
  },
})
