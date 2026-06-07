---
name: React hooks Temporal Dead Zone
description: useCallback (and useMemo) dependency arrays are evaluated immediately when the hook runs during render. Referencing a `const` variable declared later in the same component causes a TDZ ReferenceError on every render.
---

# Rule
Always define `useCallback`/`useMemo` hooks AFTER any variables they reference in their dependency arrays.

**Why:** JavaScript `const` declarations have a Temporal Dead Zone — accessing them before their declaration line throws `ReferenceError: Cannot access 'X' before initialization`. React evaluates `deps` arrays in-place during render (top to bottom), so a hook at line 865 referencing a `const` at line 1019 crashes every render.

**How to apply:** When you add a new `useCallback` that depends on another `useCallback` (e.g. `promoteMessageStatus`), place the new one AFTER its dependencies in the component body. If you need to reorganize, move the dependent hook below, not the dependency above (to keep existing code stable).
