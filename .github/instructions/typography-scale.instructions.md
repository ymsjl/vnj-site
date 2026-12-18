---
description: Typography font-size scale rules for Astro and CSS components
applyTo: 'src/**/*.{astro,css}'
---

# Typography scale

- Base every font size on `1rem` (16px at the default root font size).
- Use the fixed rem scale: `0.625rem`, `0.75rem`, `0.875rem`, `1rem`, `1.25rem`, `1.5rem`, `1.75rem`, `2rem`, `2.25rem`, `2.5rem`, `2.75rem`, `3rem`, `3.25rem`, `3.5rem`, `4rem`, `4.5rem`, `4.75rem`, `5.75rem`.
- Do not use `px` for `font-size` or isolated rem values outside the fixed scale.
- Fluid `clamp()` values may use `vw` or `svh` for the middle term, but rem minimum and maximum values must come from the fixed scale.
