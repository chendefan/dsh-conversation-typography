/**
 * 对话排版美化 —— 浏览器侧。
 *
 * 自动美化助手回复正文的排版；字体、字号、行高、间距、标题、引用、表格与代码样式
 * 均为内置默认值，不暴露为设置项。唯一可调设置是对话内容宽度。
 * 样式只使用主题变量（--dsw-alias-*）与宿主公开的字体/字号变量；
 * 宽度设置通过 Host Config（volatile 字段）→ dsh-settings 配置表单同步。
 */
const PLUGIN_ID = 'dsh-conversation-typography'
const CONTENT_WIDTH_MIN = 640
const CONTENT_WIDTH_MAX = 1600
const CONTENT_WIDTH_FALLBACK = 800

const BASE_CSS = `
/*
 * 助手回复的 Markdown 正文（排除推理过程使用的紧凑排版）。
 * 以下排版样式均为内置默认值，自动生效，不是可调设置。
 * 字体跟随 DSH 设置中的自定义字体；未设置时使用内置字体栈。
 */
[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) {
  font-family: var(--dsh-font-family-text,
    "Inter", "SF Pro Text", -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC",
    "HarmonyOS Sans SC", "MiSans", "Noto Sans SC", "Source Han Sans SC", "Microsoft YaHei",
    "Helvetica Neue", Arial, sans-serif);
  font-size: var(--dsh-content-font-size, 14px);
  line-height: 1.76;
  letter-spacing: 0.006em;
  color: var(--dsw-alias-label-primary);
  font-kerning: normal;
  text-rendering: optimizeLegibility;
  /* 让宿主基于该变量的图片段落间距与正文段落节奏一致。 */
  --dsl-markdown-paragraph-gap: 1.15em;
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
  margin: 1.15em 0;
}

[data-chat-flow] [data-chat-flow-kind="assistant-step"] div[class*="_markdown"]:not([data-markdown-variant="compact"]) :is(ul, ol) {
  margin: 1.15em 0;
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

/* 插件页设置面板（仅对话内容宽度） */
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
  heading: '对话宽度设置',
  lead: '调整对话内容的显示宽度；其他排版样式保持自动生效。修改后点击“保存”生效。',
  contentWidth: '对话内容宽度',
  contentWidthCustom: '自定义对话内容宽度',
  contentWidthFollowValue: '跟随 DSH 默认',
  contentWidthHint: '自定义宽度会覆盖并隐藏内置的宽度拖动手柄；取消勾选即可恢复默认自适应宽度和手柄。实际宽度会随窗口自动收缩。',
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
  heading: 'Conversation width',
  lead: 'Adjust how wide conversation content appears; the rest of the typography styling stays automatic. Changes take effect after you save.',
  contentWidth: 'Conversation content width',
  contentWidthCustom: 'Custom conversation content width',
  contentWidthFollowValue: 'Follow DSH default',
  contentWidthHint: 'A custom width overrides and hides the built-in width handles. Uncheck to restore the adaptive width and handles. The actual width still shrinks with the window.',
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

/** 0 表示跟随 DSH 默认宽度；自定义宽度夹在 640–1600 px。 */
function normalizeContentWidth(value) {
  if (value === undefined || value === null || value === '') return 0
  const number = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(number) || number <= 0) return 0
  return Math.round(Math.min(CONTENT_WIDTH_MAX, Math.max(CONTENT_WIDTH_MIN, number)))
}

/** 自定义宽度生效时覆盖宿主宽度变量，并隐藏内置宽度拖动手柄。 */
function buildWidthCss(value) {
  const width = normalizeContentWidth(value)
  if (width === 0) return ''
  return [
    ':root [data-conversation-content]:not([data-conversation-variant="embedded"]) {',
    `  --dsh-chat-user-width: min(${width}px, max(${CONTENT_WIDTH_MIN}px, calc(var(--dsh-conversation-column-width, 100vw) - 176px))) !important;`,
    '}',
    ':root [data-conversation-content]:not([data-conversation-variant="embedded"]) [data-width-handle] {',
    '  display: none !important;',
    '}',
  ].join('\n')
}

window.__ModuleLoader__.load({
  id: PLUGIN_ID,
  factory(require) {
    const React = require('react')
    const h = React.createElement
    let instanceSeq = 0

    /** 插件页的宽度设置面板；通过 configForms 读写 Host 的 contentWidth。 */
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

      const base = normalizeContentWidth(snapshot.value?.contentWidth)
      const value = draft ?? base
      const labels = String(locale ?? 'en').toLowerCase().startsWith('zh') ? DICT_ZH : DICT_EN
      const t = key => labels[key] ?? DICT_EN[key] ?? key
      const ready = snapshot.status === 'ready'
      const writable = ready && snapshot.writable
      const editable = writable && !saving
      const dirty = draft !== null && draft !== base

      const updateWidth = rawValue => {
        if (!editable || savingRef.current) return
        const next = normalizeContentWidth(rawValue)
        setDraft(next === base ? null : next)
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
        const next = normalizeContentWidth(value)
        void commit(next === base ? [] : [{ op: 'set', path: ['contentWidth'], value: next }])
      }

      const reset = () => {
        const user = snapshot.user !== null && typeof snapshot.user === 'object' && !Array.isArray(snapshot.user)
          ? snapshot.user
          : {}
        const ops = Object.prototype.hasOwnProperty.call(user, 'contentWidth')
          ? [{ op: 'unset', path: ['contentWidth'] }]
          : []
        void commit(ops)
      }

      const discard = () => {
        if (savingRef.current) return
        setDraft(null)
        setOutcome('')
      }

      const titleId = `${prefix}-title`
      const checkId = `${prefix}-contentWidth-custom`
      const rangeId = `${prefix}-contentWidth`
      const custom = value > 0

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
      h('div', { className: 'dsh-conv-typo-field' },
        h('div', { className: 'dsh-conv-typo-field-head' },
          h('span', { className: 'dsh-conv-typo-label' }, t('contentWidth')),
          h('output', { className: 'dsh-conv-typo-value', htmlFor: custom ? rangeId : undefined },
            custom ? `${value} px` : t('contentWidthFollowValue')),
        ),
        h('label', { className: 'dsh-conv-typo-check', htmlFor: checkId },
          h('input', {
            id: checkId, type: 'checkbox', checked: custom, disabled: !editable,
            onChange: event => updateWidth(event.target.checked ? (base > 0 ? base : CONTENT_WIDTH_FALLBACK) : 0),
          }),
          t('contentWidthCustom'),
        ),
        custom ? h('input', {
          id: rangeId, className: 'dsh-conv-typo-range', type: 'range',
          min: CONTENT_WIDTH_MIN, max: CONTENT_WIDTH_MAX, step: 10, value,
          'aria-label': t('contentWidth'), disabled: !editable,
          onChange: event => updateWidth(Number(event.target.value)),
        }) : null,
        h('p', { className: 'dsh-conv-typo-hint' }, t('contentWidthHint')),
      ),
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
        let currentWidth = 0
        const renderStyle = () => {
          if (styleElement !== undefined) styleElement.textContent = BASE_CSS + buildWidthCss(currentWidth)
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
            currentWidth = normalizeContentWidth(form.getSnapshot().value?.contentWidth)
            renderStyle()
          }
          scope.effect(() => form.subscribe(sync), 'dsh-conversation-typography: width')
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
