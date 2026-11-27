## Psycho Scripts Make No Mistakes

```
Run psychoscript code with ps-no-mistakes: `import { execute } from "ps-no-mistakes"`, then
`await execute(code, opts)` instead of `Runtime.make(opts).execute(code)`.
Every catch in the script is erased, so any error ends the run with { ok: false }.
finally blocks stay and still run. Line and column numbers in errors match your source.
```
