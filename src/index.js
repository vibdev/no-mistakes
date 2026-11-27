// no-mistakes: every catch in a psychoscript program is erased, so an error is never handled: it ends the run.
//
//   try { A } catch (e) { B }               becomes   { A }
//   try { A } catch (e) { B } finally { C } becomes   try { A } finally { C }
//
// A finally keeps its exact behavior (it still runs on return, break, and on the error on its way out). Erased text
// turns into spaces, newlines are kept, so every line and column in an error still points at the original source.

import { parse } from "acorn"
import { Runtime } from "psychoscript"

/** Every character of code[start, end) as a space, except newlines. */
const blank = (code, start, end) => code.slice(start, end).replace(/[^\r\n]/g, " ")

/** Walks an ESTree node, skipping whatever `enter` returns false for. */
function walk(node, enter) {
  if (!node || typeof node.type !== "string") return
  if (enter(node) === false) return
  for (const key in node) {
    const child = node[key]
    if (Array.isArray(child)) for (const c of child) walk(c, enter)
    else if (child && typeof child.type === "string") walk(child, enter)
  }
}

/** Returns `code` with every catch clause erased. The result is the same length as `code`. */
export function rewrite(code) {
  const ast = parse(code, {
    ecmaVersion: "latest",
    sourceType: "script",
    allowReturnOutsideFunction: true,
    allowAwaitOutsideFunction: true,
  })
  const edits = [] // [start, end) ranges to blank, never overlapping

  const visit = (node) => {
    if (node.type !== "TryStatement" || !node.handler) return
    const h = node.handler
    // With no finally, the `try` keyword goes too and the block stays a plain block (so its let/const stay scoped).
    if (!node.finalizer) edits.push([node.start, node.block.start])
    edits.push([h.start, h.end])
    // The catch body is gone, so nothing inside it needs a rewrite; the try block and finally still do.
    walk(node.block, visit)
    walk(node.finalizer, visit)
    return false
  }
  walk(ast, visit)

  let out = code
  for (const [start, end] of edits.sort((a, b) => b[0] - a[0])) out = out.slice(0, start) + blank(code, start, end) + out.slice(end)
  return out
}

/**
 * Runs `code` like `Runtime.make(options).execute(code, { signal })`, with every catch erased. Every other option
 * goes to `Runtime.make` unchanged.
 */
export function execute(code, options = {}) {
  const { signal, ...runtimeOptions } = options
  return Runtime.make(runtimeOptions).execute(rewrite(code), { signal })
}
