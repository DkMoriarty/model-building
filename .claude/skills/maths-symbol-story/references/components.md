# Motion Canvas parts for maths films

Shared module: `alan_pipeline/src/components/maths/`. The first versions of
these parts live in FIRST STAR's `src/first_star/acts/equation.ts`; lift
them into the shared module as each film needs them, with no world-specific
constants (pass a stage, a position and a size).

| part | what it does | origin in equation.ts |
|---|---|---|
| `typedLine(text, cps)` | types an equation one glyph at a time, a `key` tick per glyph (cue offsets come from the timeline) | `quadPanel`, the ASK lines |
| `glyphRow(text)` | one `Txt` node per glyph, so each symbol can move, glow, crack or be swapped | `buildEquation` tiles |
| `tile` drop / glint / flip | a symbol on a block that falls with real gravity, glints, flips to a new value | `eqDrop`, `eqSet` |
| `turn(node, k)` | ×i: rotate by −90°·k about the node's centre with a whoosh | `eqImaginary` |
| `burst / fuse` | a composite splits into prime cubes and fuses back | `eqFight` |
| `seriesTiles(terms, sums)` | terms land one by one; a live Σ readout shows the true partial sums | `eqSeries` |
| `areaGraph(f, a, b)` | an axis, a curve, an area that fills, a running integral counter | `intGraph`, `eqBreakthrough` |
| `morph(fromGlyphs, toGlyphs)` | term-by-term morph: matched glyphs slide, unmatched fade/pop | new |
| `numberLine(range)` | ticks built one sum at a time; foldable at 0; rotatable by 90° into a plane | new (FIRST TURN) |
| `complexPlane()` | grid + unit circle; points by complex value; `walk(e^{iθ})` | new (FIRST TURN) |
| `spiral(sums)` | the partial sums of Σ zⁿ/n! as arrows, each turned and shrunk | new (FIRST TURN) |
| `digitFlood(str)` | √2 / π digits pouring out at rising speed | new (FIRST TURN) |

Rules for every part:
- Positions in world units; text height at least 7% of frame height when
  it's the active line (K1).
- Every visible change is cued from the timeline (`syncTo(cue, lead)`);
  spawned tweens use `stage.spawn`, never a bare `yield task`.
- Strings and numbers come from `cues.json` (`maths` block), never computed
  in TypeScript.
- `Latex` from `@motion-canvas/2d` is fine for a static, typeset line;
  for anything animated per glyph, use `glyphRow`.
