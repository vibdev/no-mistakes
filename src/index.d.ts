import type { Runtime } from "psychoscript"

type MakeOptions = Parameters<typeof Runtime.make>[0]
type Result = Awaited<ReturnType<ReturnType<typeof Runtime.make>["execute"]>>

/** Returns `code` with every catch clause blanked out. Same length, same lines and columns. */
export function rewrite(code: string): string

/**
 * Runs `code` on psychoscript, like `Runtime.make(options).execute(code, { signal })`, with every catch erased: an
 * error is never handled and ends the run. finally blocks still run.
 */
export function execute(code: string, options?: MakeOptions & { signal?: AbortSignal }): Promise<Result>
