# Contributing to @tile-ui/theme-zimadesign

Thank you for contributing to `@tile-ui/theme-zimadesign`!

## Architecture Guardrails

1. **Theme package (`packages/theme`) stays pure CSS variables**:
    - Do not add JavaScript runtime code, Theme Providers, `@font-face`, `@import`, or CSS resets (`box-sizing`, `margin: 0`) to `packages/theme/scss/`.
    - Keep `light` and `dark` variable key sets 1:1 symmetric and acyclic.
    - Every `--tile-<component>-*` override must match a real variable consumed by `@tile-ui/styles`.
2. **Fonts package (`packages/fonts`) ships only open-source offline fonts**:
    - Only SIL OFL 1.1 / Apache 2.0 / MIT licensed font binaries may be bundled. Never add commercial fonts such as Britti Sans.
    - Preserve complete license texts alongside `.woff2` outputs and avoid external CDN URLs.
3. **Icons package (`packages/icons`) ships only clean-room MIT SVGs**:
    - Every SVG in `packages/icons/svg/` must use `viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`, `stroke-width="1.75"`, rounded caps/joins, and contain no `<script>` or hardcoded hex fills.
4. **Keep generated artifacts in sync**:
    - Whenever tokens or icons change, re-run `pnpm build && pnpm registry:build && pnpm docs:build && pnpm check:generated`.

## Verification Checklist

Run the full verification suite before opening a pull request:

```bash
pnpm verify
```
