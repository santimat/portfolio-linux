# Plan de pulido de diseño

Plan gradual para pulir el portfolio sin rediseñarlo. La identidad se mantiene: un escritorio Linux en desktop y un homescreen tipo iOS en mobile, con vidrio oscuro, Space Grotesk y un solo color de acento. El trabajo consiste en ajustar jerarquía, consistencia, estados y detalles.

- [`mobile.md`](./mobile.md): etapas M1–M8
- [`desktop.md`](./desktop.md): etapas D1–D9

## Cómo usar este plan

1. **Primero la Etapa 0**, porque las dos versiones dependen de ella.
2. Después se avanza en orden dentro de cada versión. Mobile y desktop son independientes, así que se pueden intercalar (M1, D1, M2…).
3. **Cada etapa es un commit o un PR chico.** No se empieza la siguiente hasta verificar la anterior.
4. Para verificar cada etapa:
   - `pnpm build` y `pnpm lint` sin errores.
   - Revisar en el navegador con tema **oscuro y claro**, con el fondo **Spider-Man** y con uno de gradiente.
   - Viewports de referencia: mobile **375×812** y **390×844**; desktop **1280×800**, **1440×900** y **1920×1080**.
   - Probar con teclado (Tab / Enter / Esc) los componentes que se tocaron.
5. Al terminar una etapa, se marca su checkbox en el archivo correspondiente.

> Este plan sale de leer el código, no de capturas renderizadas. Cada etapa empieza mirando la pantalla real. Si algo de lo que dice ya no aplica, se ajusta la etapa en lugar de forzarla.

---

## Etapa 0 — Base compartida (tokens y reglas)

**Objetivo:** que todos los componentes usen la misma escala de radios, de tipografía y de foco. Así las etapas siguientes se resuelven con tokens y no con valores sueltos.

**Lo que se encontró**
- Radios arbitrarios mezclados con tokens: `rounded-[15px]`, `[16px]`, `[20px]`, `[24px]`, `[26px]`, `[4px]` conviven con `rounded-icon` (10px), `rounded-window` (14px), `rounded-dock` (20px), `rounded-lg`, `rounded-md` y `rounded-xl`.
- Hay unos 38 usos de `text-[9|10|11px]`, más `text-[13px]` y `text-[15px]`. No existe una escala tipográfica definida.
- `focus-visible` aparece en solo 2 archivos, y `DesktopIcon` hasta lo anula (`focus-visible:outline-none`).
- `prefers-reduced-motion` solo cubre las olas del fondo. Ninguna animación de Framer Motion lo respeta.
- Patrones repetidos sin componente propio: "chip" (`rounded-md border bg-void-50/70 px-2.5 py-0.5 text-xs`) y "card de sección" (`rounded-icon border bg-surface p-4`).

**Cambios**
- [ ] En `src/css/global.css` (`@theme`):
  - Escala de radios con nombre propio: `--radius-chip` (6), `--radius-card` (10), `--radius-window` (14), `--radius-tile` (16), `--radius-sheet` (24/26). Reemplazar los valores arbitrarios por esos tokens.
  - Escala tipográfica: `--text-micro` (11px, el mínimo para texto legible), `--text-caption` (12), `--text-ui` (13), `--text-body` (15). Eliminar `text-[9px]` y `text-[10px]`, o justificar cada caso.
- [ ] Regla base de foco en `@layer base`: un `:focus-visible` con anillo de 2px en `--color-accent` y `outline-offset: 2px`. Sacar el `focus-visible:outline-none` de `DesktopIcon`.
- [ ] Envolver la app con `<MotionConfig reducedMotion="user">` en `App.tsx`.
- [ ] Extraer `<Chip>` y `<SectionCard>` (en `src/components/ui/`) y usarlos en About, Stack, Projects y Games. Todavía sin cambiar cómo se ven: solo se unifica.
- [ ] Revisar el contraste de `--color-ink-faint` (#848078 sobre #08090b) y de `ink-faint` en tema claro (#7b808c sobre #f4f2ee), que queda cerca del límite AA. Usar `ink-faint` solo en texto decorativo o subirle el contraste.

**Listo cuando:** `grep -rE "rounded-\[|text-\[(9|10)px\]" src` no devuelve nada (o solo excepciones comentadas), el foco se ve al navegar con Tab en ambos temas y con "reducir movimiento" activo en el SO no hay animaciones de escala.
