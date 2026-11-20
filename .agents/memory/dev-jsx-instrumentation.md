---
name: Development JSX instrumentation
description: Development-only JSX instrumentation can reject explicit generic arguments that production builds accept.
---

Avoid explicit generic type arguments on JSX component tags in new UI code; use inference or typed wrapper callbacks instead.

**Why:** The development metadata instrumentation inserted attributes before a JSX generic argument, producing invalid syntax in the Vite React/Babel transform. TypeScript, esbuild component checks and the production build all passed while the actual preview failed.

**How to apply:** When a preview reports a JSX parse error mentioning injected `data-replit-metadata` near a generic component, remove the explicit JSX type argument without weakening the component's types. Verify the served development module as well as static checks.
