# Pulido — versión desktop (≥ 768px)

Shell: `src/components/layout/*`, más `Window`, `DesktopIcons`, `MusicWidget` y `src/components/windows/*`.
Requisito previo: [Etapa 0](./README.md#etapa-0--base-compartida-tokens-y-reglas).

Avance: D1 ☑ · D2 ☑ · D3 ☑ · D4 ☑ · D5 ☑ · D6 ☑ · D7 ☑ · D8 ☑ · D9 ☐

---

## D1 — Primera impresión y layout inicial

**Problema:** al entrar se abren 3 ventanas a la vez (Proyectos, Stack y Sobre mí), además del widget de música, los íconos y el toast, y todo compite. `getInitialDesktopLayout` usa números fijos (`leftOffset = 200`, Proyectos con 260px de alto fijo) y Stack, que habla de cómo está hecho el sitio, ocupa la columna derecha antes que el contenido sobre vos. Entre 768 y ~1100px el bento mínimo (660px + 200 de offset) no entra.

- [x] Redefinir qué se abre al inicio: **Sobre mí** como ventana principal y **Proyectos** al lado. Stack se saca del arranque (sigue en el escritorio y en Ajustes).
- [x] Layout inicial a partir de la grilla real de íconos (no un `leftOffset` fijo) y con breakpoints: menos de 1100px, una sola ventana centrada; de 1100 a 1600, dos columnas; más de 1600, dos columnas con un ancho máximo y márgenes generosos (que no se estire a 1920).
- [x] La altura de Proyectos depende del contenido (4 cards), no fija en 260.
- [x] Toast de bienvenida: retrasarlo hasta después de la animación de apertura de las ventanas, o reemplazarlo por un hint dentro de la ventana principal.

**Hecho (2026-12-02):** layout en `src/utils/initialLayout.ts` con métricas compartidas en `src/utils/desktopGrid.ts`. Verificado en 1280×800, 1440×900, 1920×1080, 1024×768 y 900×700. Pendiente menor: el toast de bienvenida todavía tapa ~7s la esquina de la ventana derecha; se retoma en D3.

**Listo cuando:** en 1280×800, 1440×900 y 1920×1080 la primera pantalla tiene un foco claro (vos y tu trabajo), nada se pisa y en 900×700 no hay ventanas cortadas.

---

## D2 — Ventana: chrome y estados

**Problema:** los 3 botones de la barra de título son círculos neutros de 20px que solo muestran color al hover, así que no se reconoce cuál es cuál hasta pasar el mouse. El título va en 13px, centrado en una grilla de 3 columnas. Entre la ventana enfocada y la desenfocada solo cambian un poco el borde y la sombra. El contenido tiene `px-4 pt-4`, igual en una ventana de 480 que en una de 960.

- [x] Decidir el lenguaje de los controles, porque hoy están a la izquierda como en macOS dentro de un "escritorio Linux": o se adopta el estilo GNOME/KDE (derecha, ícono visible) o se mantiene la izquierda con color siempre visible en la ventana enfocada. Elegir uno y aplicarlo también al snap menu.
- [x] Área de hit de 28px para cada control (el visual puede quedar en 14–16px).
- [x] Ventana desenfocada: título en `ink-muted`, controles atenuados y una sombra más chata. La enfocada tiene que distinguirse a simple vista.
- [x] Ícono de la app junto al título (ya existe `windowItem.icon`).
- [x] Padding del contenido que responda al ancho: `px-5` desde ~640px y `px-6` desde ~900px (con container queries sobre la ventana).
- [x] Animación de minimizar hacia el ícono del dock, no una escala en el lugar.

**Hecho (2026-12-02):** controles a la izquierda con color siempre visible en la ventana enfocada (gris en las demás, se colorean al pasar el mouse), área de clic de 24×28, ícono junto al título, sombra `--shadow-window-idle` para desenfocadas, padding por container query y minimizar hacia el ítem del dock (`data-dock-item`). Verificado en 1440×900.

**Listo cuando:** con 3 ventanas abiertas se sabe cuál está activa sin buscarla y los controles se identifican sin hover.

---

## D3 — Barra superior y dock

**Problema:** `TopPanel` usa 13px con el reloj al centro y Ajustes a la derecha, y no hay nada que lo identifique como tu espacio. En el dock, el auto-hide se activa recién con la primera interacción, lo que puede hacer que "desaparezca" de golpe. Las separaciones son líneas de 1px.

- [x] TopPanel: a la izquierda, tu nombre o marca (o un menú "Santino" con Sobre mí, CV y Contacto), además de la app activa. Así funciona como navegación y no solo como decoración.
- [x] Indicadores de estado reales (tema, música sonando) en lugar de íconos de sistema genéricos.
- [x] Dock: magnificación sutil al hover (≤ 1.2×, solo con `prefers-reduced-motion: no-preference`), tooltips consistentes y un punto de "abierta" o "enfocada" que se distinga bien.
- [x] Auto-hide: mostrar una pista (una línea de 3px abajo) mientras el dock está oculto. Revisar si el auto-hide aporta en pantallas de 900px de alto o más; quizás solo debería activarse si una ventana se superpone con él.
- [x] Al hacer clic en una app del dock con la ventana enfocada se minimiza (comportamiento actual). Confirmar que sea intencional y consistente con el menú contextual.

**Hecho (2026-12-02):**
- Barra superior: menú "Santino Maturo" (Sobre mí, Proyectos, Certificados, Feedback, GitHub, LinkedIn, X), app activa, indicador de música sonando (clic para pausar) y botón de tema. Menús con navegación por flechas y `Esc` (`PanelMenu`).
- La bienvenida pasó del toast al centro de la barra (7 s, se descarta al primer clic): ya no tapa ventanas. En mobile sigue el toast.
- Dock: componente común `DockButton` con magnificación ≤1.2× según cercanía (sin animación con "reducir movimiento"), tooltips iguales, enfocada = píldora de acento y abierta = punto.
- Auto-ocultado solo si una ventana visible se superpone con el dock; mientras está oculto se ve una línea de pista abajo.
- Clic en la app enfocada la minimiza en los tres tipos de ítem (comportamiento unificado).
- Contacto: "Escribime" en el menú copia el email al portapapeles y ofrece abrir el cliente de correo. Pendiente: sumar el CV cuando exista.

**Listo cuando:** se puede llegar a contacto y CV desde la barra superior, y el dock nunca "se pierde" sin dejar rastro.

---

## D4 — Íconos del escritorio y widget de música

**Problema:** al hover, el ícono usa `drop-shadow(0 0 10px rgba(255,255,255,0.4))`, un glow blanco fijo que no respeta el tema claro. La selección se marca solo con escala y borde. "Juegos" y "Proyectos" comparten `folder.svg`. Para abrir hace falta doble clic, y nada lo indica.

- [x] Hover y selección: fondo `surface-hover` detrás del ícono y del label (como en Nautilus o Dolphin) en lugar del glow. Label seleccionado con fondo de acento.
- [x] Foco con teclado visible (por la Etapa 0) y navegación con flechas entre íconos.
- [x] Ícono propio para Juegos.
- [x] Doble clic: se mantiene, pero el `title` o un tooltip después de 600ms dice "Doble clic para abrir". Un solo clic selecciona.
- [x] `MusicWidget`: alinear su radio, padding y tipografía con las ventanas. Agregar un grip o zona de arrastre visible y los estados de carga y error (los mismos que en M7).

**Hecho (2026-12-02):**
- Íconos: fondo `surface-hover` al pasar el mouse y `surface-active` + etiqueta en color de acento al seleccionar (sin el glow blanco). Foco visible, Tab entra a un solo ícono (roving tabindex), flechas para moverse por la grilla y Enter para abrir. `title` "Doble clic para abrir".
- Juegos usa `src/assets/icons/games.svg` en desktop y también en el homescreen mobile.
- Widget de música: padding y sombra alineados con las ventanas, grip visible arriba, estado "Cargando reproductor…" y error con "Reintentar" (el hook detecta si la API de YouTube no carga o no queda lista en 12 s).
- Pendiente de verificar a ojo: el estado de error del widget (no se pudo simular el bloqueo de YouTube en el navegador de pruebas).

**Listo cuando:** en tema claro no queda ningún glow blanco y con teclado se puede seleccionar y abrir cualquier ícono.

---

## D5 — Ventana "Sobre mí" (contenido principal)

**Problema:** el avatar mide 64px, el nombre va en `text-lg` y "Software Developer" en `text-sm`: la jerarquía es débil para la pieza más importante. Las tres secciones usan la misma card con el mismo peso, y "Estudios" tiene cards dentro de una card. Los tags de la bio ("Técnico Programador", "Estudiante de Sistemas"…) repiten lo que ya dice el texto.

- [x] Header: avatar de 96px o más, nombre en 24–28px semibold, rol en `ink-muted` y una fila de acciones (Contacto, CV, GitHub y LinkedIn) como botones reales.
- [x] Sacar los tags redundantes de la bio, o reemplazarlos por algo que no esté en el texto.
- [x] Tecnologías: agruparlas (Backend, Frontend, Datos) en lugar de listar 12 chips iguales.
- [x] Estudios: una lista o timeline sin cards anidadas, con el estado como texto o un punto de color, no como un badge con borde.
- [x] Con más de 800px de ancho, layout en 2 columnas (bio a la izquierda; tecnologías y estudios a la derecha) usando container queries.

**Hecho (2026-12-02):**
- Header: avatar de 96px, nombre en 26px semibold, rol "Software Developer · Fullstack con foco en backend" y acciones Escribime (copia el email, mismo helper que el menú: `src/utils/contact.ts`), GitHub y LinkedIn.
- Se quitaron los tags redundantes de la bio.
- Tecnologías agrupadas en Backend, Frontend y Datos ("DataBricks" → "Databricks", "Data Analysis" → "Análisis de datos").
- Estudios como línea de tiempo sin cards anidadas (punto verde = finalizada, acento = en curso).
- Desde 800px de ancho de ventana: Sobre mí y Tecnologías en una fila pareja, Estudios abajo en dos columnas. En mobile queda en una columna.
- CV: pendiente hasta tener el archivo.

**Listo cuando:** en 3 segundos se identifica quién sos, qué hacés y cómo contactarte, y no hay cards dentro de cards.

---

## D6 — Proyectos y certificados

**Problema:** `ProjectCard` muestra un ícono de 36px, el nombre y una descripción truncada a 2 líneas: no hay imagen, ni tecnologías, ni rol, y nada indica que abre un sitio. Se lee como una carpeta de archivos y no como una vidriera. La barra `~/Desktop/Proyectos` suma metáfora pero no información.

- [x] Card de proyecto con un preview (captura del sitio en `src/assets/img/projects/`), nombre, una línea de valor, 2–4 tecnologías como `<Chip>` y un ↗ al hover.
- [x] Un proyecto destacado ocupa 2 columnas.
- [x] Barra de ruta: dejarla, ya que encaja con la metáfora de desktop, pero sumarle un toggle de vista grilla/lista funcional o sacarla.
- [x] Revisar `BrowserWindow`: estado de carga del iframe, mensaje si el sitio bloquea el embebido (X-Frame-Options) y botón "Abrir en pestaña nueva" siempre visible.
- [x] Certificados: mismo tratamiento de cards y visor de imagen (`ImageViewerWindow`) con zoom y cierre con `Esc`.

**Hecho (2026-12-02):**
- Cards con preview (capturas en `src/assets/img/projects/*.jpg`, 960×600), ícono, nombre, descripción, tecnologías, dominio y ↗ al pasar el mouse. Sin captura, cae al ícono sobre un fondo de acento.
- Grilla con columnas `minmax(220px, 1fr)` (certificados: 180px): al maximizar se agregan columnas en vez de agrandar las cards, así no se ven gigantes ni borrosas.
- gestiON destacado: ocupa dos columnas con preview panorámica cuando entran dos; en una columna, preview normal. Proyectos ahora ocupa todo el alto libre de su columna en el layout inicial.
- `FolderBar` compartida (Proyectos, Certificados, Juegos) con toggle grilla/lista funcional en Proyectos (se recuerda en `localStorage`).
- Navegador: overlay de carga, aviso con "Abrir en pestaña nueva" y "Reintentar" si tarda más de 9 s, y botón "Abrir en pestaña nueva" siempre visible.
- Certificados: mismas cards; visor con zoom 2× (clic en la imagen o botón) y `Esc` (primero saca el zoom, después cierra).
- Pendiente: completar tecnologías de cada proyecto (solo se cargó lo verificable: Astro en tres sitios) y revisar la URL de "Portfolio PDF via JSON", que hoy abre este mismo portfolio.

**Listo cuando:** la ventana de Proyectos se entiende sin abrir ningún proyecto y cada card explica qué es y con qué está hecho.

---

## D7 — Ventanas secundarias (Stack, Juegos, Feedback, Apariencia, redes)

- [x] Stack: el grupo "Desarrollo asistido por IA" y "Entorno de desarrollo" tienen un solo ítem cada uno. Fusionarlos en "Herramientas" para que no haya cards casi vacías.
- [x] Juegos: cards alineadas con las de Proyectos (D6), con preview y récord personal si existe.
- [x] Feedback: formulario con labels visibles, foco claro, estados de envío, éxito, error y rate-limit, y lista de feedbacks con el mismo `<SectionCard>`.
- [x] Apariencia: confirmar que las previews de acento y de fondo se aplican en vivo y que el control seleccionado se distingue sin depender solo del color.
- [x] GitHub, LinkedIn y X: header consistente entre las tres (avatar, nombre, botón "Ver perfil ↗") y skeletons mientras cargan.

**Hecho (2026-12-02):**
- Stack: fusionados "Desarrollo asistido por IA" y "Entorno de desarrollo" en "Herramientas" (`StackWindow.tsx`).
- Juegos: `FolderBar` compartida, cards alineadas con Proyectos (preview en `src/assets/img/games/*.jpg`, ícono, descripción, tags, ↗ al hover/focus) y badge de récord personal en Stack Game si el jugador figura en el Top 10.
- Feedback: labels visibles con contadores de caracteres, foco automático al abrir el formulario, reseteo limpio al cerrar/reabrir, estados inline de validación, error y rate-limit (429), spinner al enviar, toast de éxito y lista de comentarios con el mismo sistema de cards.
- Apariencia: previews de fondos y acentos reactivos en vivo (CSS vars), grillas por container queries (`@[440px]` / `@[560px]`) e indicador de selección con ícono `<Check>` y borde/peso tipográfico en los tres radiogroups (tema, fondo y color base).
- Redes (GitHub, LinkedIn y X): encabezado unificado `SocialProfileHeader` (banner o gradiente de acento, avatar ampliable, nombre, subtítulo y botón "Ver perfil en … ↗"), skeletons de carga en `GitHubStats` y `GitHubRepoList` (grilla con container query `@[480px]:grid-cols-2`), y formación en LinkedIn alineada al timeline sin cards anidadas de D5.
- Verificado en navegador en tema oscuro y claro, más `pnpm build` y `pnpm lint` sin errores ni warnings.

**Listo cuando:** todas las ventanas comparten el mismo sistema de cards, chips, encabezados y estados.

---

## D8 — Movimiento y microinteracciones

**Problema:** las curvas de easing están repetidas en varios archivos (`[0.22, 1, 0.36, 1]`) y las duraciones varían entre 0.14 y 0.28 sin criterio.

- [x] Tokens de movimiento en `src/utils/motion.ts`: `ease.out`, `ease.inOut` y duraciones `fast` (0.14), `base` (0.22) y `slow` (0.32). Reemplazar los literales.
- [x] Apertura de ventana desde el ícono o el ítem del dock que la abrió (origen de la transformación), en lugar de escalar desde el centro.
- [x] Snap preview: transición suave del overlay y feedback al soltar.
- [x] Hover de botones y cards: solo color y borde, sin escalas en cards grandes (hoy hay `scale-105` en varios íconos).
- [x] Verificar que todo respete `MotionConfig reducedMotion` (Etapa 0).

**Hecho (2026-12-03):**
- Tokens de movimiento centralizados en `src/utils/motion.ts` (`ease.out`, `ease.inOut`, `duration.fast/base/slow` y presets `transition.fast/base/slow`); reemplazados todos los literales de Framer Motion en desktop y mobile (14 componentes).
- Apertura de ventana desde su origen (`Window.tsx`): `getOpenOriginOffset` detecta el ícono del escritorio (`[data-desktop-icon]`) o el ítem del dock (`[data-dock-item]`) que la disparó y anima desde esa posición hacia su lugar final.
- `SnapPreviewOverlay`: morph suave con `layout` entre zonas de snap (sin parpadeo al cambiar de zona), borde/fondo en acento y feedback visual + sonoro (`justSnapped`) al soltar una ventana o elegir zona en `SnapLayoutMenu`.
- Eliminadas las escalas al hover en avatares y swatches (`AboutWindow`, `SocialProfileHeader`, `AppearanceWindow`); el hover queda solo en color y borde.
- `<MotionConfig reducedMotion="user">` agregado en `App.tsx` para que con "reducir movimiento" las transformaciones queden desactivadas y solo hagan fade.

**Listo cuando:** abrir, minimizar, cerrar y hacer snap se sienten de la misma familia, y con "reducir movimiento" todo es instantáneo o con fade.

---

## D9 — Tema claro, accesibilidad y revisión final

- [ ] Recorrer todas las ventanas en tema claro: los `rgba` fijos en componentes (grep `rgba(` en `src/components`) que no estén atados a tokens se reemplazan por variables.
- [ ] Scrollbar: el `scrollbar-color` del fallback está fijo en blanco. Agregar la variante clara.
- [ ] Navegación completa con teclado: abrir un ícono, moverse entre ventanas (por ejemplo con Alt+\`), cerrar con un atajo y que nada quede atrapado.
- [ ] Lectores de pantalla: las ventanas como `role="dialog"` o región con `aria-labelledby`; el dock y la barra superior como landmarks.
- [ ] Capturas finales en 1280×800, 1440×900 y 1920×1080, en ambos temas, en `docs/pulido-diseno/capturas/desktop/`.

**Listo cuando:** ambos temas se ven igual de terminados, todo se puede usar con teclado y las capturas finales quedan guardadas.
