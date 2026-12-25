/** Host half of the conversation typography bundle. */
import Schema from '@deepseek-ai/schemastery'

/**
 * The bundle exposes exactly one editable preference: the conversation content width.
 * All other typography styling is fixed; no other settings are exposed.
 * The field is volatile so the settings form can change it while the Web UI applies it live.
 */
export const Config = Schema.object({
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
