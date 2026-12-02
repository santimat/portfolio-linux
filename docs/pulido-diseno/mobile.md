# Pulido — versión mobile (< 768px)

Shell: `src/components/mobile/*`, activada desde `App.tsx` con `(max-width: 767px)`.
Requisito previo: [Etapa 0](./README.md#etapa-0--base-compartida-tokens-y-reglas).

Avance: M1 ☐ · M2 ☐ · M3 ☐ · M4 ☐ · M5 ☐ · M6 ☐ · M7 ☐ · M8 ☐

---

## M1 — Safe areas y quitar el "teléfono dentro del teléfono"

**Problema:** en un celular real, el navegador ya muestra su propia barra de estado e indicador de inicio. `MobileStatusBar` dibuja otra barra con hora, una Dynamic Island falsa y señal/wifi/batería, y `MobileShell` suma un home indicator falso. El resultado es chrome duplicado. Tampoco hay `viewport-fit=cover` ni `env(safe-area-inset-*)`, así que en iPhone el dock puede quedar pegado al indicador del sistema.

- [ ] `index.html`: `viewport` con `viewport-fit=cover`.
- [ ] `MobileStatusBar`: sacar la Dynamic Island y los íconos de señal, wifi y batería. Dejar una barra superior propia con hora, nombre o app activa y, si sirve, el acceso a tema. Altura `max(44px, env(safe-area-inset-top))`.
- [ ] `MobileShell`: sacar el home indicator decorativo del homescreen. Agregar al dock `padding-bottom: max(12px, env(safe-area-inset-bottom))`.
- [ ] `MobileAppSheet`: lo mismo arriba (`pt-11` → safe-area) y abajo. El home indicator del sheet se puede quedar solo si funciona como botón real; si no, se reemplaza por la acción de inicio en la barra.
- [ ] `index.html`: `theme-color` sincronizado con el tema (oscuro/claro) mediante `media="(prefers-color-scheme: …)"`, o actualizado desde `useTheme`.

**Listo cuando:** en Safari iOS y Chrome Android (o en DevTools con notch) no se ve chrome duplicado, nada queda tapado por el notch ni por la barra de gestos y el dock tiene aire abajo.

---

## M2 — Jerarquía del homescreen (página 1)

**Problema:** la página principal tiene el hero y 3 íconos grandes, con mucho espacio vacío abajo. El hero dice "Software Dev", el nombre y "@santimat", pero no explica qué hacés ni invita a una acción. Además, el avatar del dock ("Sobre mí") repite el destino del hero.

- [ ] `MobileHeroWidget`: sumar una línea de valor (por ejemplo "Fullstack · foco backend") y un estado real, como "Disponible para…", si aplica. Revisar el chip "Software Dev" en 10px uppercase: pasarlo a `text-micro` o integrarlo al subtítulo.
- [ ] Verificar el handle: el hero dice `@santimat` y `index.html` dice `twitter:creator @sant1mat`. Unificar.
- [ ] Decidir qué hace el slot del dock que hoy es "Sobre mí" (duplica el hero). Opciones: email/contacto, o CV. Así el dock queda solo para contacto y redes.
- [ ] Agregar en la página 1 un bloque "Proyecto destacado" (una card con imagen o ícono, nombre y una línea) que abra el proyecto principal. Hoy los proyectos, que son lo más importante, están detrás de una carpeta genérica.
- [ ] Distribución vertical: que el contenido de la página 1 llene el alto disponible de forma intencional (hero arriba, apps y destacado al medio, nada flotando en un vacío grande).

**Listo cuando:** en 375×812 la primera pantalla, sin scroll, responde quién sos, qué hacés y dónde ver tu trabajo, y no queda un hueco grande sin uso.

---

## M3 — Íconos de app, dock y legibilidad sobre fondos

**Problema:** conviven íconos de 72px (`featured`) y 60px, más los botones del dock de 56px con `rounded-[15px]`, cada uno con un radio distinto. Los labels miden 11px con `drop-shadow` y su color depende de un `overDarkWallpaper` que solo contempla Spider-Man. "Juegos" usa el mismo `folder.svg` que "Proyectos".

- [ ] Unificar los tamaños de tile en 2: app (60) y dock (56), con un solo token de radio (`--radius-tile`) y el padding interno proporcional.
- [ ] Ícono propio para "Juegos" (por ejemplo `Gamepad2` o un SVG nuevo), para distinguirlo de Proyectos.
- [ ] Revisar `accentGlow` en Juegos: si el acento destaca un juego y no los proyectos, la jerarquía queda invertida. Pasar el glow al proyecto destacado (M2) o eliminarlo.
- [ ] Generalizar `overDarkWallpaper` a "fondo con imagen" (y a futuros fondos), en lugar de comparar con `=== 'spiderman'` en 3 archivos. Centralizarlo en `useTheme` (por ejemplo `wallpaperTone: 'image' | 'pattern'`).
- [ ] Labels: 12px semibold, con un contraste verificado sobre los 6 fondos y en ambos temas.

**Listo cuando:** en los 6 fondos y los 2 temas, todos los labels se leen bien y los tiles muestran solo 2 tamaños y 1 radio.

---

## M4 — Navegación entre páginas y descubribilidad

**Problema:** la página 2 (música, Stack, Feedback, Apariencia y Fondos) solo se descubre deslizando, y el indicador de puntos es chico (6px). La grilla de la página 2 es de 4 columnas con 4 íconos, mientras que la de la página 1 es de 3.

- [ ] Indicador de páginas: aumentar el área táctil a 44×24 alrededor de los puntos (los puntos pueden quedar chicos) y mostrar el nombre de la página activa como texto.
- [ ] Primera visita: una pista sutil de que hay otra página, como un "peek" de 12–16px de la página 2 o una animación de los puntos. Se guarda en `localStorage` para no repetirla.
- [ ] Alinear la grilla de la página 2 con la de la página 1 (mismas columnas y gaps), para que al deslizar los íconos no "salten".
- [ ] Revisar el orden: Feedback es una conversión valiosa y quizás merece estar en la página 1.

**Listo cuando:** alguien que entra por primera vez llega a la página 2 sin que se lo expliquen, y al deslizar las grillas quedan alineadas.

---

## M5 — App sheet (pantalla de app abierta)

**Problema:** `MobileAppSheet` tiene una barra de navegación de 48px con botones de 32px (debajo de los 44px recomendados), el título en 14px, contenido con `px-4` y una animación de escala que abre y cierra igual para cualquier transición. No hay gesto para volver.

- [ ] Áreas táctiles de "Atrás" e "Inicio" de al menos 44×44.
- [ ] Título grande a la iOS ("large title", 28px) que colapsa a 17px en la barra al hacer scroll. Alternativa más simple: título de 17px semibold.
- [ ] Transición direccional: al abrir desde el homescreen, escala desde el ícono o sube; al navegar a una sub-app (Juegos → Sudoku), desliza horizontal; al volver, en sentido inverso.
- [ ] Gesto de volver: swipe desde el borde izquierdo (o bajar el sheet) con Framer Motion `drag`, con umbral y spring.
- [ ] Revisar el `bg-void/90` + blur sobre el fondo animado: en tema claro, confirmar que no quede lavado.

**Listo cuando:** abrir, navegar y volver se sienten como transiciones distintas, todo se puede tocar con el pulgar y volver con un gesto funciona en iOS y Android sin romper el scroll vertical.

---

## M6 — Contenido de las apps en mobile

**Problema:** las ventanas (`src/components/windows/*`) se diseñaron para desktop y se reutilizan tal cual. Hay barras de ruta tipo `~/Desktop/Proyectos` en `font-mono` (una metáfora de escritorio que en mobile no suma), grillas de 2 columnas con descripciones de 2 líneas y cards con poco aire.

- [ ] Pasar un flag `variant: 'mobile' | 'desktop'` (o un contexto) a `WindowContent` para que cada ventana adapte su densidad.
- [ ] Proyectos: en mobile, lista vertical con cards más grandes (ícono de 48px, nombre, descripción completa, tecnologías y una flecha ↗ que indique que abre un sitio). Sacar la barra de ruta.
- [ ] Sobre mí: avatar más grande, chips de tecnologías con `<Chip>`, estudios en lista y no en cards anidadas (hoy hay card dentro de card).
- [ ] Certificados, Stack, Feedback, GitHub, LinkedIn y X: revisar una por una que nada se corte en 375px, que no haya scroll horizontal y que los botones sean de al menos 44px.
- [ ] Juegos (Sudoku / Stack Game): verificar que el tablero entre en 375×667 sin scroll y que los controles queden al alcance del pulgar.
- [ ] Toast de bienvenida (`App.tsx`): en mobile dice "Reorganizá ventanas", y ahí no hay ventanas. Usar un texto distinto por shell y ubicarlo `top-center` debajo de la barra.

**Listo cuando:** se recorren todas las apps en 375×812 sin scroll horizontal, sin texto cortado y sin metáforas de escritorio que no aplican.

---

## M7 — Sheet de fondos y estados

**Problema:** `MobileWallpaperSheet` no se cierra arrastrando, no atrapa el foco y no tiene `Esc`. Las miniaturas miden 48px de alto y el texto, 11px. El reproductor de música no muestra un estado claro mientras carga la API de YouTube o si falla.

- [ ] Sheet: drag-to-dismiss con grabber funcional, foco inicial en el sheet, `Esc` para cerrar y devolución del foco al ícono "Fondos" al cerrar.
- [ ] Miniaturas más altas (alrededor de 72px) con una relación de aspecto parecida a la del teléfono, para previsualizar mejor.
- [ ] `MobileMusicWidget`: estados de carga (skeleton), error (mensaje y reintento) y "sin interacción todavía", para que no parezca roto antes del primer toque.
- [ ] Revisar los estados vacíos y de error en Feedback (envío, rate-limit) y en el leaderboard de juegos.

**Listo cuando:** se pueden provocar los estados de carga, error y vacío (red lenta o bloqueando YouTube en DevTools) y cada uno se ve intencional.

---

## M8 — Rendimiento percibido y revisión final

- [ ] Medir en un celular de gama media (o con throttling 4× CPU): el costo de `AsciiBackground` y de las 3 olas con `blur-3xl` más `backdrop-blur` apilados. Si cae de 60fps, bajar el blur o pausar las animaciones mientras hay un app sheet abierto.
- [ ] `me.webp`: servirla con el tamaño adecuado (`srcset`) para el hero y el dock.
- [ ] `AppShellFallback`: que el fallback de carga ya muestre la barra superior y el dock en esqueleto, para evitar el salto visual.
- [ ] Recorrido completo en 375×812 y 390×844, con tema claro/oscuro y 2 fondos. Guardar capturas en `docs/pulido-diseno/capturas/mobile/`.

**Listo cuando:** el recorrido se ve fluido con throttling y las capturas finales quedan guardadas.
