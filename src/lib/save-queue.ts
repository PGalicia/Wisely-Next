export type SaveState =
  | { status: 'saved' }
  | { status: 'saving' }
  | { status: 'error'; message: string; error: unknown }

/**
 * Sends saves one at a time, always with the newest data.
 *
 * Each save replaces everything, so while one is in flight, later changes wait and only
 * the newest of them is sent once it finishes. An older save can never land after a
 * newer one and overwrite it. A failed save keeps the data: the next change, or retry(),
 * sends it again.
 */
export function createSaveQueue<T>(save: (data: T) => Promise<void>, onChange: (state: SaveState) => void) {
  let latest: T | undefined
  /** Bumped on every schedule(); `saved` is the version known to be stored. */
  let version = 0
  let saved = 0
  let running = false

  async function run() {
    if (running) return
    running = true
    while (saved < version) {
      const v = version
      onChange({ status: 'saving' })
      try {
        await save(latest as T)
        saved = v
      } catch (e) {
        // Newer data arrived during the failed save: try again with it straight away.
        if (version !== v) continue
        running = false
        onChange({ status: 'error', message: e instanceof Error ? e.message : 'The save failed.', error: e })
        return
      }
    }
    running = false
    onChange({ status: 'saved' })
  }

  return {
    schedule(data: T) {
      latest = data
      version++
      void run()
    },
    /** Sends the newest data again after a failure. */
    retry() {
      void run()
    },
    /** True while some change is not yet confirmed as stored. */
    hasUnsavedChanges: () => saved < version,
  }
}
