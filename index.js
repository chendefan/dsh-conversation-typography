/** Host half of the conversation typography bundle. */
import Schema from '@deepseek-ai/schemastery'

/**
 * Typography preferences edited on the plugin's page. Every field is volatile:
 * the Plugins settings form can change them while the Web UI applies them live.
 */
export const Config = Schema.object({
  fontSource: Schema.union(['follow', 'builtin', 'custom'])
    .default('follow')
    .description('Font source for assistant replies: follow DSH settings, the built-in stack, or a custom stack.')
    .volatile(),
  fontFamily: Schema.string()
    .max(500)
    .default('')
    .description('Comma-separated custom font families, used when fontSource is custom.')
    .volatile(),
  fontSize: Schema.number()
    .min(0)
    .max(22)
    .default(0)
    .description('Body font size in px; 0 follows the DSH content font size.')
    .volatile(),
  lineHeight: Schema.number()
    .min(1.3)
    .max(2.2)
    .default(1.76)
    .description('Body line height as a unitless multiplier.')
    .volatile(),
  letterSpacing: Schema.number()
    .min(-0.02)
    .max(0.06)
    .default(0.006)
    .description('Body letter spacing in em.')
    .volatile(),
  paragraphGap: Schema.number()
    .min(0.5)
    .max(2.2)
    .default(1.15)
    .description('Paragraph and list gap in em.')
    .volatile(),
  contentWidth: Schema.number()
    .min(0)
    .max(1600)
    .default(0)
    .description('Conversation content width in px; 0 follows the DSH layout and keeps the built-in width handles.')
    .volatile(),
})

/** The bundle renders its own settings page in the Plugins panel. */
export function apply(ctx) {
  ctx.inject(['settings'], (child) => {
    child.effect(() => child.settings.configure({ auto: false }, ctx.fiber))
  })
}
