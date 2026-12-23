# Habitual

Rastreador personal de hábitos, agua y rachas. Todo corre en el navegador: no hay backend ni base de datos, y los datos viven en `localStorage` bajo la clave `habitual.v1`. La interfaz está en español rioplatense.

**Stack:** Vite, React 18, TypeScript, Tailwind CSS 3, Framer Motion, Recharts, Zustand (con `persist`), date-fns y date-fns-tz, Sonner.

## Cómo correrlo

Necesita Node 20 o más nuevo.

```bash
npm install
npm run dev        # servidor de desarrollo
npm run check      # tipos + pruebas + build de producción
npm run build      # genera dist/ (estático, rutas relativas)
npm run preview    # sirve dist/ en local
```

El build es un sitio estático. Como las pestañas usan el hash de la URL (`#/habitos`) y los assets son relativos, `dist/` funciona en la raíz de un dominio o en una subcarpeta (por ejemplo GitHub Pages en `/HT/`) sin reglas de servidor.

## Contraseña

La contraseña vive en `src/config.ts` como `APP_PASSWORD`. Es una traba simple del lado del cliente para que nadie abra la app si te dejás la pantalla prendida.

- **No es seguridad real.** La constante viaja dentro del JavaScript publicado y, si el repositorio es público, también está en el código fuente.
- La sesión desbloqueada se guarda en `sessionStorage`: sobrevive a un refresh, no a cerrar la pestaña. "Bloquear ahora" está en Ajustes.
- Los datos (hábitos, ánimo, racha) no se cifran. Quien abra el navegador de tu equipo puede leerlos desde las herramientas de desarrollo.

## Hora de Buenos Aires

Todo "hoy" sale de `America/Argentina/Buenos_Aires`, nunca de la zona del dispositivo:

- Las claves de día (`YYYY-MM-DD`) se calculan con `date-fns-tz` en `src/lib/dates.ts`. Después de esa conversión, una clave es solo una fecha de calendario y la aritmética de días no depende de ninguna zona.
- Un único temporizador (`src/store/clock.ts`) late en el borde de cada segundo y avisa del cambio de día a medianoche. También se dispara al volver a la pestaña, porque los navegadores frenan los timers en segundo plano.
- El agua se reinicia sola a medianoche: el total de ayer pasa a `waterLog` y el contador de hoy vuelve a cero. Las rachas y los casilleros de hábitos usan la misma fecha.
- El reloj usa `hourCycle: "h23"`, así a medianoche muestra `00:00:00` y no `24:00:00`.

## Modelo de datos

Es el del pedido, con tres ampliaciones necesarias:

| Campo | Para qué |
|---|---|
| `waterLog` | Total de vasos de los días ya cerrados. El gráfico de 7 días no se podría armar solo con el contador de hoy. |
| `moods` | Mapa `fecha -> 1 a 5`. Equivale a una lista de `MoodEntry` pero evita duplicados por día. |
| `celebratedDay` | Último día en que sonó la celebración de "día perfecto", para que no se repita al recargar. |

Los datos guardados y los respaldos importados pasan por `sanitizeAppData` (`src/lib/backup.ts`): un archivo editado a mano o un `localStorage` dañado no puede romper la app.

## Cómo se cuentan los porcentajes

- Un hábito cuenta como cumplido en un día cuando llega a su meta diaria (`targetPerDay`). Con meta mayor a 1, cada toque suma uno y, al llegar a la meta, el siguiente toque limpia el día.
- El cumplimiento diario es `hábitos cumplidos / hábitos activos que ya existían ese día`. Los archivados no entran en los porcentajes, pero conservan su historial.
- Un hábito existe desde su fecha de creación, o desde el primer día que le tildaste algo si cargaste días anteriores.
- La racha de un hábito sigue viva mientras no pase el día sin tildar: si hoy todavía está abierto, cuenta hasta ayer.

## Decisiones de diseño

| Decisión | Motivo |
|---|---|
| Carbón cálido con un solo acento ámbar | El ámbar se usa para la acción principal y la posición actual (día de hoy, pestaña activa). Un solo color de acción evita decidir de más. Rojo solo para lo que destruye datos. |
| Motivo del anillo que se cierra | El logo es un anillo casi cerrado con un tilde. El mismo anillo muestra el avance del día, de la racha y los estados vacíos. |
| Space Grotesk para títulos y cifras, Inter para el resto | Los números grandes (reloj, racha) necesitan dígitos con carácter y tabulares; Inter rinde mejor en texto denso. Ambas son OFL y se sirven desde `@fontsource-variable`. |
| Bordes de control con contraste de 3:1 (`--ctl`) | Los casilleros y campos vacíos tienen que verse en tema claro; `--line` queda para divisores. |
| Tres radios (10, 16 y 24 px) y escala tipográfica fija | Menos decisiones por pantalla y coherencia entre piezas. |
| Sombra solo en diálogos y avisos | Las demás superficies son planas: nada flota sin motivo. |
| El aurora y el grano viven solo en la pantalla de bloqueo | Es el momento de marca. Se mueve despacio con transformaciones y se desmonta al entrar. Con "reducir movimiento" queda quieta. |
| Iconos de `lucide-react` solo en controles | Navegación y botones. Lo que ilustra contenido (hábitos, ánimo) usa emoji elegido por la persona. |
| Los emoji son caracteres del sistema | Se ven distinto en cada sistema operativo. Si querés que luzcan igual en todos lados, habría que servirlos como imágenes (y revisar su licencia). |
| Pestañas con `layoutId` | El indicador se desliza entre ítems, en la barra lateral (escritorio) y en la barra inferior (celular). |
| Gráficos con Recharts, cargados bajo demanda | Progreso y Agua se descargan al abrirlas, así el primer render no paga por la librería de gráficos. Cada gráfico trae su tabla de datos. |

## Accesibilidad y copy

- Todo el texto visible está en español de Argentina (voseo); código, comentarios y commits están en inglés.
- Navegación completa con teclado, foco visible, diálogos con trampa de foco y `Esc`, atajo `N` para un hábito nuevo.
- Respeta `prefers-reduced-motion`: sin confeti, sin animaciones de entrada ni bucles.
- En celular, los controles tocables miden 44 px o más. Las excepciones son las celdas del mapa de calor (32 px en celular y 24 px en escritorio, por encima del mínimo de WCAG 2.2, criterio 2.5.8; cada una es un botón con su fecha y estado) y, en escritorio, los íconos de editar, archivar y borrar de cada fila (36 px).

## Estructura

```
src/
  config.ts          contraseña, zona horaria, límites
  lib/               lógica pura y con pruebas: fechas, estadísticas, agua, racha, respaldos
  store/             Zustand (datos persistidos), reloj compartido, sesión y estado de UI
  components/        piezas compartidas (pantalla de bloqueo, navegación, modales, vaso, mapa de calor)
  tabs/              una pantalla por pestaña
```

## Verificación

- `npm test`: 35 pruebas de la lógica (zona horaria de Buenos Aires, reinicio de medianoche, rachas, porcentajes, respaldos).
- Se recorrió la app en un navegador real, en tema oscuro y claro, de 320 a 1440 px: bloqueo, hábitos, agua, día perfecto, racha, exportar e importar, borrar datos y reinicio de medianoche con el reloj del dispositivo en otra zona horaria. Sin errores en consola ni desbordes, y sin violaciones en axe (WCAG 2.2 AA).
- Esas pasadas son manuales y no están en el repositorio. Las pruebas automáticas cubren la lógica, no la interfaz.
