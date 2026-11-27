<img src="assets/demo.svg" alt="Someone has turned their chair away from the monitor to face the night window, feet up, smoking, while the terminal behind them scrolls through steps that all pass." width="100%">

## Psycho Scripts Make No Mistakes

```
Run psychoscript code with ps-no-mistakes: `import { execute } from "ps-no-mistakes"`, then
`await execute(code, opts)` instead of `Runtime.make(opts).execute(code)`.
Every catch in the script is erased, so any error ends the run with { ok: false }.
finally blocks stay and still run. Line and column numbers in errors match your source.
```
<sub>library(?) for https://psychoscript.com</sub>
