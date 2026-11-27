import { expect, test } from "bun:test"
import { Host } from "psychoscript"
import { execute, rewrite } from "../src/index.js"

const boom = () => Host.fn(() => { throw Host.fail("Error", "boom") })

test("try/catch becomes a plain block, same length, same lines and columns", () => {
  const code = `try { a() } catch (e) {\n  b(e)\n}\nc()`
  const out = rewrite(code)
  expect(out).toBe("    { a() }" + " ".repeat(12) + "\n" + " ".repeat(6) + "\n \nc()")
  expect(out.length).toBe(code.length)
})

test("try/catch/finally keeps try and finally, loses the catch", () => {
  expect(rewrite(`try { a() } catch { b() } finally { c() }`)).toBe(`try { a() }               finally { c() }`)
})

test("try/finally is left as it is", () => {
  const code = `try { a() } finally { c() }`
  expect(rewrite(code)).toBe(code)
})

test("an error that would have been caught ends the run", async () => {
  const r = await execute(`try { await fail() } catch (e) { return "handled" }\nreturn "after"`, { globals: () => ({ fail: boom() }) })
  expect(r.ok).toBe(false)
  expect(r.error.message).toContain("boom")
})

test("a block with no error runs as before", async () => {
  const r = await execute(`let x = 1; try { x = 2 } catch { x = 3 } return x`)
  expect(r).toMatchObject({ ok: true, value: 2 })
})

test("finally still runs on the way out of an error, and on return", async () => {
  const seen = []
  const note = Host.fn(([s]) => { seen.push(s); return null })
  const r1 = await execute(`try { await fail() } catch { await note("catch") } finally { await note("finally") }`, {
    globals: () => ({ fail: boom(), note }),
  })
  expect(r1.ok).toBe(false)
  const r2 = await execute(`function f() { try { return 1 } catch { return 2 } finally { note("finally 2") } } return f()`, {
    globals: () => ({ note }),
  })
  expect(r2).toMatchObject({ ok: true, value: 1 })
  expect(seen).toEqual(["finally", "finally 2"])
})

test("let and const inside the try stay scoped to it", async () => {
  const r = await execute(`const x = "outer"; try { const x = "inner" } catch {} return x`)
  expect(r).toMatchObject({ ok: true, value: "outer" })
})

test("nested tries: inside try blocks, finally blocks and plain functions are all erased", async () => {
  const code = `
    function sync() { try { throw new Error("in sync") } catch { return "caught" } }
    try {
      try { sync() } catch { return "inner" }
    } catch { return "outer" } finally { try { 1 } catch { 2 } }
  `
  const out = rewrite(code)
  expect(out).not.toContain("catch")
  const r = await execute(code)
  expect(r.ok).toBe(false)
  expect(r.error.message).toContain("in sync")
})

test("a try inside a catch goes with the catch", () => {
  const out = rewrite(`try { a() } catch { try { b() } catch { c() } }`)
  expect(out.trim()).toBe("{ a() }")
})
