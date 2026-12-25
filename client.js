/**
 * 对话排版美化 —— 浏览器侧。
 *
 * 向页面注入一份作用域限定在对话流内的样式表，并在插件页提供设置面板。
 * 样式只使用主题变量（--dsw-alias-*）与宿主公开的字体/字号变量；可调项
 * 通过 Host Config（volatile 字段）→ dsh-settings 配置表单同步到此处。
 */
const PLUGIN_ID = 'dsh-conversation-typography'
const FIELDS = ['fontSource', 'fontFamily', 'fontSize', 'lineHeight', 'letterSpacing', 'paragraphGap', 'contentWidth']
const FONT_SOURCES = ['follow', 'builtin', 'custom']
const FONT_SIZE_FALLBACK = 15
const CONTENT_WIDTH_FALLBACK = 800
const CONTENT_WIDTH_MIN = 640
const FONT_FAMILY_LIMIT = 500
const GENERIC_FAMILIES = new Set([
  'serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif', 'ui-sans-serif',
  'ui-monospace', 'ui-rounded', 'emoji', 'math', 'fangsong', '-apple-system', 'blinkmacsystemfont',
])

/** 与 Host index.js 的 Config 默认值保持一致；配置表单尚未就绪时作为回退。 */
const DEFAULT_CONFIG = Object.freeze({
  fontSource: 'follow',
  fontFamily: '',
  fontSize: 0,
  lineHeight: 1.76,
  letterSpacing: 0.006,
  paragraphGap: 1.15,
  contentWidth: 0,
})

const BASE_CSS = `
:root {
  --dsh-conv-typo-builtin-font: "Inter", "SF Pro Text", -apple-system, BlinkMacSystemFont, "Segoe UI",
    "PingFang SC", "HarmonyOS Sans SC", "MiSans", "Noto Sans SC", "Source Han Sans SC",
    "Microsoft YaHei", "Helvetica Neue", Arial, sans-serif;
}

/*
 * 助手回复的 Markdown 正文（排除推理过程使用的紧凑排版）。
 * 字体优先级：手动 --dsh-conv-typo-font > 插件设置中的字体来源 > DSH 自定义字体 > 内置字体栈。
 */
[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) {
  --dsh-conv-typo-effective-gap: var(--dsh-conv-typo-gap, var(--dsh-conv-typo-gap-config, 1.15em));
  --dsh-conv-typo-font-delta: calc(var(--dsh-conv-typo-font-size-config, var(--dsh-content-font-size, 14px)) - 14px);
  font-family: var(--dsh-conv-typo-font, var(--dsh-conv-typo-font-config, var(--dsh-font-family-text, var(--dsh-conv-typo-builtin-font))));
  font-size: var(--dsh-conv-typo-font-size-config, var(--dsh-content-font-size, 14px));
  line-height: var(--dsh-conv-typo-leading, var(--dsh-conv-typo-leading-config, 1.76));
  letter-spacing: var(--dsh-conv-typo-tracking, var(--dsh-conv-typo-tracking-config, 0.006em));
  color: var(--dsw-alias-label-primary);
  font-kerning: normal;
  text-rendering: optimizeLegibility;
  /* 让宿主基于该变量的图片段落间距一起跟随新的段落节奏。 */
  --dsl-markdown-paragraph-gap: var(--dsh-conv-typo-effective-gap);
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
  font-size: calc(23px + var(--dsh-conv-typo-font-delta, 0px));
  line-height: 1.32;
  font-weight: 700;
}

[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) h2 {
  margin: 1.2em 0 0.55em;
  padding-bottom: 0.32em;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  font-size: calc(19px + var(--dsh-conv-typo-font-delta, 0px));
  line-height: 1.38;
  font-weight: 600;
}

[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) h3 {
  margin: 1.2em 0 0.48em;
  font-size: calc(17px + var(--dsh-conv-typo-font-delta, 0px));
  line-height: 1.45;
  font-weight: 600;
}

[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) h4 {
  margin: 1.15em 0 0.4em;
  font-size: calc(15px + var(--dsh-conv-typo-font-delta, 0px));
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
  margin: var(--dsh-conv-typo-effective-gap) 0;
}

[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) :is(ul, ol) {
  margin: var(--dsh-conv-typo-effective-gap) 0;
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

/* 插件页设置面板 */
.dsh-conv-typo-settings {
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-width: 680px;
  min-width: 0;
  font-family: var(--dsw-font-family);
  color: var(--dsw-alias-label-primary);
}

.dsh-conv-typo-settings-head {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.dsh-conv-typo-settings-title {
  margin: 0;
  font-size: 16px;
  line-height: 24px;
  font-weight: 600;
  letter-spacing: 0;
  color: var(--dsw-alias-label-primary);
}

.dsh-conv-typo-settings-lead {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}

.dsh-conv-typo-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 14px;
  border-top: 0.5px solid var(--dsw-alias-border-l1);
}

.dsh-conv-typo-group-title {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--dsw-alias-label-secondary);
}

.dsh-conv-typo-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.dsh-conv-typo-field-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.dsh-conv-typo-label {
  font-size: 13px;
  line-height: 20px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}

.dsh-conv-typo-value {
  flex: none;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
  font-variant-numeric: tabular-nums;
}

.dsh-conv-typo-hint {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}

.dsh-conv-typo-range {
  width: 100%;
  margin: 0;
  accent-color: var(--dsw-alias-brand-primary);
  cursor: pointer;
}

.dsh-conv-typo-range:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.dsh-conv-typo-select,
.dsh-conv-typo-input {
  box-sizing: border-box;
  width: 100%;
  height: 32px;
  padding: 0 10px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-sm);
  background: var(--dsw-specific-input-major, var(--dsw-alias-bg-layer-2));
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
}

.dsh-conv-typo-input::placeholder {
  color: var(--dsw-alias-label-tertiary);
}

.dsh-conv-typo-select:focus-visible,
.dsh-conv-typo-input:focus-visible {
  outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 1px;
}

.dsh-conv-typo-select:disabled,
.dsh-conv-typo-input:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.dsh-conv-typo-check {
  display: flex;
  align-items: center;
  gap: 8px;
  width: fit-content;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
  cursor: pointer;
}

.dsh-conv-typo-check input {
  width: 15px;
  height: 15px;
  margin: 0;
  accent-color: var(--dsw-alias-brand-primary);
  cursor: pointer;
}

.dsh-conv-typo-check input:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.dsh-conv-typo-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding-top: 2px;
}

.dsh-conv-typo-status {
  flex: 1 1 120px;
  min-width: 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}

.dsh-conv-typo-status[data-tone="error"] {
  color: var(--dsw-alias-state-error-primary);
}

.dsh-conv-typo-button {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 28px;
  padding: 0 10px;
  border: 0;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  cursor: pointer;
}

.dsh-conv-typo-button:focus-visible {
  outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}

.dsh-conv-typo-button:disabled {
  cursor: not-allowed;
  opacity: 0.4;
}

.dsh-conv-typo-button-primary {
  background: var(--dsw-alias-button-primary-fill);
  color: var(--dsw-alias-label-primary-foreground);
}

.dsh-conv-typo-button-secondary {
  box-shadow: inset 0 0 0 var(--dsh-hairline-width, 0.5px) var(--dsw-alias-border-l3);
}

.dsh-conv-typo-button-ghost {
  color: var(--dsw-alias-label-secondary);
}

@media (hover: hover) {
  .dsh-conv-typo-button-primary:hover:not(:disabled) {
    background: var(--dsw-alias-button-primary-hover);
  }

  .dsh-conv-typo-button-secondary:hover:not(:disabled),
  .dsh-conv-typo-button-ghost:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}
`

const DICT_ZH = {
  heading: '排版设置',
  lead: '调整助手回复的字体、行距与间距，以及对话内容的显示宽度。修改后点击“保存”生效。',
  groupFont: '字体',
  fontSource: '字体来源',
  fontFollow: '跟随 DSH 字体设置',
  fontBuiltin: '内置优化字体栈',
  fontCustom: '自定义字体栈',
  fontFamily: '自定义字体栈',
  fontFamilyPlaceholder: '"LXGW WenKai", "PingFang SC", sans-serif',
  fontFamilyHint: '输入逗号分隔的字体名；留空时使用内置字体栈。',
  fontHint: '“跟随 DSH 字体设置”优先使用 DSH 设置里的自定义字体，未设置时使用内置字体栈。',
  groupType: '排版',
  fontSize: '正文字号',
  fontSizeCustom: '自定义正文字号',
  fontSizeHint: '不勾选时跟随 DSH 设置中的“内容字号”。',
  fontSizeFollowValue: '跟随 DSH',
  lineHeight: '行高',
  letterSpacing: '字距',
  paragraphGap: '段落间距',
  gapHint: '同时作用于列表外边距与图片段落间距。',
  groupWidth: '对话宽度',
  contentWidth: '对话内容宽度',
  contentWidthCustom: '自定义对话内容宽度',
  contentWidthFollowValue: '跟随 DSH 默认',
  contentWidthHint: '自定义宽度会覆盖并暂时隐藏内置的宽度拖动手柄；取消勾选即可恢复默认自适应宽度和手柄。实际宽度会随窗口自动收缩。',
  scopeNote: '排版只作用于助手回复的正文；推理过程、工具详情和其他区域保持原样。',
  save: '保存',
  reset: '恢复默认',
  discard: '放弃更改',
  saving: '正在保存…',
  saved: '已保存',
  unsaved: '有未保存的更改',
  saveFailed: '保存失败，请重试',
  loading: '正在加载设置…',
  unavailable: '当前环境无法读取这个插件的设置。',
  readonly: '当前设置为只读。',
}

const DICT_EN = {
  heading: 'Typography settings',
  lead: 'Tune the font, line spacing, and gaps of assistant replies, plus how wide conversation content appears. Changes take effect after you save.',
  groupFont: 'Font',
  fontSource: 'Font source',
  fontFollow: 'Follow DSH font settings',
  fontBuiltin: 'Built-in optimized stack',
  fontCustom: 'Custom font stack',
  fontFamily: 'Custom font stack',
  fontFamilyPlaceholder: '"Inter", "PingFang SC", sans-serif',
  fontFamilyHint: 'Enter a comma-separated list of font families. Leave empty to use the built-in stack.',
  fontHint: 'Follow DSH font settings uses the custom font from Settings when one is set; otherwise it falls back to the built-in stack.',
  groupType: 'Typography',
  fontSize: 'Body font size',
  fontSizeCustom: 'Custom body font size',
  fontSizeHint: 'When unchecked, follows the content font size in DSH Settings.',
  fontSizeFollowValue: 'Follow DSH',
  lineHeight: 'Line height',
  letterSpacing: 'Letter spacing',
  paragraphGap: 'Paragraph spacing',
  gapHint: 'Also controls list margins and the spacing of image paragraphs.',
  groupWidth: 'Conversation width',
  contentWidth: 'Conversation content width',
  contentWidthCustom: 'Custom conversation content width',
  contentWidthFollowValue: 'Follow DSH default',
  contentWidthHint: 'A custom width overrides the built-in width handles and hides them while active. Uncheck to restore the adaptive width and handles. The actual width still shrinks with the window.',
  scopeNote: 'Typography applies to assistant reply bodies only; reasoning, tool details, and other areas stay unchanged.',
  save: 'Save',
  reset: 'Restore defaults',
  discard: 'Discard changes',
  saving: 'Saving…',
  saved: 'Saved',
  unsaved: 'Unsaved changes',
  saveFailed: 'Could not save. Please try again.',
  loading: 'Loading settings…',
  unavailable: 'Settings are not available in this environment.',
  readonly: 'This configuration is read-only.',
}

/** 将任意输入夹到数值区间，非数字时使用回退值。 */
function clamp(value, min, max, fallback) {
  if (value === undefined || value === null || value === '') return fallback
  const number = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback
}

/** 四舍五入到指定小数位，避免滑杆产生长尾小数。 */
function roundTo(value, digits) {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

/** 规范化并夹取设置值；UI、样式与保存共用同一套规则。 */
function normalizeConfig(value) {
  const source = value !== null && typeof value === 'object' ? value : {}
  const rawFontSize = source.fontSize === undefined || source.fontSize === null || source.fontSize === ''
    ? 0
    : Number(source.fontSize)
  const rawContentWidth = source.contentWidth === undefined || source.contentWidth === null || source.contentWidth === ''
    ? 0
    : Number(source.contentWidth)
  return {
    fontSource: FONT_SOURCES.includes(source.fontSource) ? source.fontSource : DEFAULT_CONFIG.fontSource,
    fontFamily: typeof source.fontFamily === 'string' ? source.fontFamily.slice(0, FONT_FAMILY_LIMIT) : '',
    fontSize: Number.isFinite(rawFontSize) && rawFontSize > 0
      ? Math.round(clamp(rawFontSize, 10, 22, FONT_SIZE_FALLBACK))
      : 0,
    lineHeight: roundTo(clamp(source.lineHeight, 1.3, 2.2, DEFAULT_CONFIG.lineHeight), 2),
    letterSpacing: roundTo(clamp(source.letterSpacing, -0.02, 0.06, DEFAULT_CONFIG.letterSpacing), 3),
    paragraphGap: roundTo(clamp(source.paragraphGap, 0.5, 2.2, DEFAULT_CONFIG.paragraphGap), 2),
    contentWidth: Number.isFinite(rawContentWidth) && rawContentWidth > 0
      ? Math.round(clamp(rawContentWidth, CONTENT_WIDTH_MIN, 1600, CONTENT_WIDTH_FALLBACK))
      : 0,
  }
}

/** 把逗号分隔的字体名转换为安全的 CSS 字体列表（与 DSH 的字体设置规则一致）。 */
function normalizeFontFamily(value) {
  const families = String(value ?? '').split(',')
    .map(name => name.replace(/["'\\<>\u0000-\u001f\u007f]/gu, '').replace(/\s+/gu, ' ').trim())
    .filter(name => name !== '')
    .slice(0, 12)
    .map(name => GENERIC_FAMILIES.has(name.toLowerCase()) ? name : `"${name}"`)
  let list = ''
  for (const family of families) {
    const candidate = list === '' ? family : `${list}, ${family}`
    if (candidate.length > FONT_FAMILY_LIMIT) break
    list = candidate
  }
  return list
}

/** 生成跟随当前设置变化的 CSS 变量与对话宽度覆盖规则。 */
function buildRuntimeCss(config) {
  const current = normalizeConfig(config)
  const lines = [
    ':root {',
    `  --dsh-conv-typo-leading-config: ${current.lineHeight};`,
    `  --dsh-conv-typo-tracking-config: ${current.letterSpacing}em;`,
    `  --dsh-conv-typo-gap-config: ${current.paragraphGap}em;`,
  ]
  if (current.fontSource === 'builtin') {
    lines.push('  --dsh-conv-typo-font-config: var(--dsh-conv-typo-builtin-font);')
  } else if (current.fontSource === 'custom') {
    const stack = normalizeFontFamily(current.fontFamily)
    lines.push(`  --dsh-conv-typo-font-config: ${stack === '' ? 'var(--dsh-conv-typo-builtin-font)' : stack};`)
  }
  if (current.fontSize > 0) lines.push(`  --dsh-conv-typo-font-size-config: ${current.fontSize}px;`)
  lines.push('}')
  if (current.contentWidth > 0) {
    lines.push(
      ':root [data-conversation-content]:not([data-conversation-variant="embedded"]) {',
      `  --dsh-chat-user-width: min(${current.contentWidth}px, max(${CONTENT_WIDTH_MIN}px, calc(var(--dsh-conversation-column-width, 100vw) - 176px))) !important;`,
      '}',
      ':root [data-conversation-content]:not([data-conversation-variant="embedded"]) [data-width-handle] {',
      '  display: none !important;',
      '}',
    )
  }
  return lines.join('\n')
}

window.__ModuleLoader__.load({
  id: PLUGIN_ID,
  factory(require) {
    const React = require('react')
    const h = React.createElement
    let instanceSeq = 0

    function sameConfig(left, right) {
      return FIELDS.every(field => field === 'fontFamily' && left.fontSource !== 'custom'
        ? true
        : left[field] === right[field])
    }

    /** 插件页的排版设置面板；通过 configForms 读写 Host 的 volatile 配置。 */
    function SettingsPanel(props) {
      const form = props.configForm
      const localeService = props.localeService
      const [snapshot, setSnapshot] = React.useState(() => form.getSnapshot())
      const [draft, setDraft] = React.useState(null)
      const [saving, setSaving] = React.useState(false)
      const [outcome, setOutcome] = React.useState('')
      const [locale, setLocale] = React.useState(() => {
        try { return localeService?.getLocale?.().active ?? 'en' } catch { return 'en' }
      })
      const mounted = React.useRef(false)
      const savingRef = React.useRef(false)
      const sequence = React.useRef(0)
      if (sequence.current === 0) sequence.current = ++instanceSeq
      const prefix = `dsh-conv-typo-${sequence.current}`

      React.useEffect(() => {
        if (localeService === undefined || typeof localeService.subscribe !== 'function'
          || typeof localeService.getLocale !== 'function') return undefined
        let active = true
        const syncLocale = () => { if (active) setLocale(localeService.getLocale().active) }
        syncLocale()
        const dispose = localeService.subscribe(syncLocale)
        return () => { active = false; dispose() }
      }, [localeService])

      React.useEffect(() => {
        mounted.current = true
        let active = true
        const sync = () => { if (active) setSnapshot(form.getSnapshot()) }
        sync()
        const dispose = form.subscribe(sync)
        return () => {
          active = false
          mounted.current = false
          dispose()
        }
      }, [form])

      const base = normalizeConfig(snapshot.value)
      const values = draft ?? base
      const labels = String(locale ?? 'en').toLowerCase().startsWith('zh') ? DICT_ZH : DICT_EN
      const t = key => labels[key] ?? DICT_EN[key] ?? key
      const ready = snapshot.status === 'ready'
      const writable = ready && snapshot.writable
      const editable = writable && !saving
      const dirty = draft !== null && !sameConfig(draft, base)

      const updateField = (field, rawValue) => {
        if (!editable || savingRef.current) return
        let nextValue = rawValue
        if (field === 'fontSource') nextValue = FONT_SOURCES.includes(rawValue) ? rawValue : 'follow'
        else if (field === 'fontFamily') nextValue = String(rawValue).slice(0, FONT_FAMILY_LIMIT)
        else if (field === 'fontSize' || field === 'contentWidth') {
          const numeric = Number(rawValue)
          nextValue = Number.isFinite(numeric) && numeric > 0
            ? Math.round(field === 'fontSize' ? clamp(numeric, 10, 22, FONT_SIZE_FALLBACK) : clamp(numeric, CONTENT_WIDTH_MIN, 1600, CONTENT_WIDTH_FALLBACK))
            : 0
        } else if (field === 'lineHeight') nextValue = roundTo(clamp(rawValue, 1.3, 2.2, DEFAULT_CONFIG.lineHeight), 2)
        else if (field === 'letterSpacing') nextValue = roundTo(clamp(rawValue, -0.02, 0.06, DEFAULT_CONFIG.letterSpacing), 3)
        else if (field === 'paragraphGap') nextValue = roundTo(clamp(rawValue, 0.5, 2.2, DEFAULT_CONFIG.paragraphGap), 2)
        const next = { ...values, [field]: nextValue }
        setDraft(sameConfig(next, base) ? null : next)
        setOutcome('')
      }

      const commit = async ops => {
        if (savingRef.current) return
        if (ops.length === 0) {
          setDraft(null)
          setOutcome('saved')
          return
        }
        savingRef.current = true
        setSaving(true)
        setOutcome('')
        try {
          const accepted = await form.mutate(ops)
          if (!mounted.current) return
          if (accepted) {
            setDraft(null)
            setOutcome('saved')
          } else {
            setOutcome('saveFailed')
          }
        } catch {
          if (mounted.current) setOutcome('saveFailed')
        } finally {
          savingRef.current = false
          if (mounted.current) setSaving(false)
        }
      }

      const save = () => {
        const next = normalizeConfig(values)
        const ops = FIELDS
          .filter(field => (field !== 'fontFamily' || next.fontSource === 'custom') && next[field] !== base[field])
          .map(field => ({ op: 'set', path: [field], value: next[field] }))
        void commit(ops)
      }

      const reset = () => {
        const user = snapshot.user !== null && typeof snapshot.user === 'object' && !Array.isArray(snapshot.user)
          ? snapshot.user
          : {}
        const ops = FIELDS.filter(field => Object.prototype.hasOwnProperty.call(user, field))
          .map(field => ({ op: 'unset', path: [field] }))
        void commit(ops)
      }

      const discard = () => {
        if (savingRef.current) return
        setDraft(null)
        setOutcome('')
      }

      const format = value => String(value)
      const rangeRow = (field, labelKey, value, config) => {
        const id = `${prefix}-${field}`
        const text = field === 'lineHeight' ? format(value) : `${format(value)} ${config.unit}`
        return h('div', { className: 'dsh-conv-typo-field', key: field },
          h('div', { className: 'dsh-conv-typo-field-head' },
            h('label', { className: 'dsh-conv-typo-label', htmlFor: id }, t(labelKey)),
            h('output', { className: 'dsh-conv-typo-value', htmlFor: id }, text),
          ),
          h('input', {
            id, className: 'dsh-conv-typo-range', type: 'range',
            min: config.min, max: config.max, step: config.step, value,
            disabled: !editable, onChange: event => updateField(field, Number(event.target.value)),
          }),
        )
      }
      const customNumberRow = (field, config) => {
        const value = values[field]
        const custom = value > 0
        const rangeId = `${prefix}-${field}`
        const checkId = `${prefix}-${field}-custom`
        return h('div', { className: 'dsh-conv-typo-field', key: field },
          h('div', { className: 'dsh-conv-typo-field-head' },
            h('span', { className: 'dsh-conv-typo-label' }, t(config.labelKey)),
            h('output', { className: 'dsh-conv-typo-value', htmlFor: custom ? rangeId : undefined },
              custom ? `${format(value)} ${config.unit}` : t(config.followKey)),
          ),
          h('label', { className: 'dsh-conv-typo-check', htmlFor: checkId },
            h('input', {
              id: checkId, type: 'checkbox', checked: custom, disabled: !editable,
              onChange: event => updateField(field, event.target.checked ? config.fallback : 0),
            }),
            t(config.checkKey),
          ),
          custom ? h('input', {
            id: rangeId, className: 'dsh-conv-typo-range', type: 'range',
            min: config.min, max: config.max, step: config.step, value,
            'aria-label': t(config.labelKey), disabled: !editable,
            onChange: event => updateField(field, Number(event.target.value)),
          }) : null,
          h('p', { className: 'dsh-conv-typo-hint' }, t(config.hintKey)),
        )
      }

      const lineConfig = { min: 1.3, max: 2.2, step: 0.01, unit: '' }
      const trackingConfig = { min: -0.02, max: 0.06, step: 0.001, unit: 'em' }
      const gapConfig = { min: 0.5, max: 2.2, step: 0.05, unit: 'em' }
      const fontSizeConfig = {
        labelKey: 'fontSize', checkKey: 'fontSizeCustom', followKey: 'fontSizeFollowValue', hintKey: 'fontSizeHint',
        min: 10, max: 22, step: 1, fallback: FONT_SIZE_FALLBACK, unit: 'px',
      }
      const widthConfig = {
        labelKey: 'contentWidth', checkKey: 'contentWidthCustom', followKey: 'contentWidthFollowValue', hintKey: 'contentWidthHint',
        min: CONTENT_WIDTH_MIN, max: 1600, step: 10, fallback: CONTENT_WIDTH_FALLBACK, unit: 'px',
      }
      const fontSourceId = `${prefix}-fontSource`
      const fontFamilyId = `${prefix}-fontFamily`
      const titleId = `${prefix}-title`

      let statusKey = ''
      let statusTone
      if (snapshot.status === 'loading') statusKey = 'loading'
      else if (snapshot.status === 'unavailable') statusKey = 'unavailable'
      else if (!snapshot.writable) statusKey = 'readonly'
      else if (saving) statusKey = 'saving'
      else if (outcome === 'saved') statusKey = 'saved'
      else if (outcome === 'saveFailed') {
        statusKey = 'saveFailed'
        statusTone = 'error'
      } else if (dirty) statusKey = 'unsaved'

      return h('section', {
        className: 'dsh-conv-typo-settings', 'aria-labelledby': titleId, 'aria-busy': saving || undefined,
      },
      h('div', { className: 'dsh-conv-typo-settings-head' },
        h('h3', { id: titleId, className: 'dsh-conv-typo-settings-title' }, t('heading')),
        h('p', { className: 'dsh-conv-typo-settings-lead' }, t('lead')),
      ),
      h('div', { className: 'dsh-conv-typo-group' },
        h('h4', { className: 'dsh-conv-typo-group-title' }, t('groupFont')),
        h('div', { className: 'dsh-conv-typo-field' },
          h('label', { className: 'dsh-conv-typo-label', htmlFor: fontSourceId }, t('fontSource')),
          h('select', {
            id: fontSourceId, className: 'dsh-conv-typo-select', value: values.fontSource, disabled: !editable,
            onChange: event => updateField('fontSource', event.target.value),
          },
          h('option', { value: 'follow' }, t('fontFollow')),
          h('option', { value: 'builtin' }, t('fontBuiltin')),
          h('option', { value: 'custom' }, t('fontCustom'))),
          h('p', { className: 'dsh-conv-typo-hint' }, t('fontHint')),
        ),
        values.fontSource === 'custom' ? h('div', { className: 'dsh-conv-typo-field' },
          h('label', { className: 'dsh-conv-typo-label', htmlFor: fontFamilyId }, t('fontFamily')),
          h('input', {
            id: fontFamilyId, className: 'dsh-conv-typo-input', type: 'text', value: values.fontFamily,
            placeholder: t('fontFamilyPlaceholder'), maxLength: FONT_FAMILY_LIMIT, spellCheck: false, autoComplete: 'off',
            disabled: !editable, onChange: event => updateField('fontFamily', event.target.value),
          }),
          h('p', { className: 'dsh-conv-typo-hint' }, t('fontFamilyHint')),
        ) : null,
      ),
      h('div', { className: 'dsh-conv-typo-group' },
        h('h4', { className: 'dsh-conv-typo-group-title' }, t('groupType')),
        customNumberRow('fontSize', fontSizeConfig),
        rangeRow('lineHeight', 'lineHeight', values.lineHeight, lineConfig),
        rangeRow('letterSpacing', 'letterSpacing', values.letterSpacing, trackingConfig),
        rangeRow('paragraphGap', 'paragraphGap', values.paragraphGap, gapConfig),
        h('p', { className: 'dsh-conv-typo-hint' }, t('gapHint')),
      ),
      h('div', { className: 'dsh-conv-typo-group' },
        h('h4', { className: 'dsh-conv-typo-group-title' }, t('groupWidth')),
        customNumberRow('contentWidth', widthConfig),
      ),
      h('p', { className: 'dsh-conv-typo-hint' }, t('scopeNote')),
      h('div', { className: 'dsh-conv-typo-actions' },
        h('button', {
          type: 'button', className: 'dsh-conv-typo-button dsh-conv-typo-button-primary',
          disabled: !editable || !dirty, onClick: save,
        }, t('save')),
        h('button', {
          type: 'button', className: 'dsh-conv-typo-button dsh-conv-typo-button-secondary',
          disabled: !writable || saving, onClick: reset,
        }, t('reset')),
        dirty ? h('button', {
          type: 'button', className: 'dsh-conv-typo-button dsh-conv-typo-button-ghost',
          disabled: saving, onClick: discard,
        }, t('discard')) : null,
        h('span', {
          className: 'dsh-conv-typo-status', role: 'status', 'aria-live': 'polite',
          'data-tone': statusTone || undefined,
        }, statusKey === '' ? '' : t(statusKey)),
      ))
    }

    /** 配置插槽的摘要视图不渲染表单，只在 bundle 页面显示完整设置。 */
    function BundleConfig(props) {
      if (props.view === 'summary') return null
      return h(SettingsPanel, props)
    }

    return {
      inject: [],
      apply(ctx) {
        let styleElement
        let current = DEFAULT_CONFIG
        const renderStyle = () => {
          if (styleElement !== undefined) styleElement.textContent = BASE_CSS + buildRuntimeCss(current)
        }
        ctx.effect(() => {
          if (typeof document === 'undefined') return () => {}
          styleElement = document.createElement('style')
          styleElement.setAttribute('data-dsh-plugin', PLUGIN_ID)
          renderStyle()
          document.head.appendChild(styleElement)
          return () => {
            styleElement.remove()
            styleElement = undefined
          }
        }, 'dsh-conversation-typography: stylesheet')

        ctx.inject(['configForms', 'slots', 'locale'], scope => {
          const form = scope.configForms.get(PLUGIN_ID)
          const sync = () => {
            current = normalizeConfig(form.getSnapshot().value)
            renderStyle()
          }
          scope.effect(() => form.subscribe(sync), 'dsh-conversation-typography: settings')
          sync()
          scope.slots.inject('plugins.bundle.config', () => scope.slots.register({
            name: 'plugins.bundle.config',
            key: PLUGIN_ID,
            inject: () => ({ configForm: form, localeService: scope.locale }),
          }, BundleConfig))
        })
      },
    }
  },
})
