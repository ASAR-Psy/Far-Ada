# Far-Ada: sistema de diseño

> **Cómo se usa:** antes de construir una pantalla, busca `design-system/far-ada/pages/[pantalla].md`.
> Si existe, sus reglas mandan sobre este archivo. Si no, sigue este archivo.

**Proyecto:** Far-Ada
**Generado:** 2026-12-26 con ui-ux-pro-max (perfil "Educational App", estilo Claymorphism)
**Ajustado:** 2026-12-26 para respetar el encargo original. Ver "Cambios sobre lo generado" al final.
**Maquetas:** https://claude.ai/artifact/WUMqJyKTvUDaKKDAM4LGAi (privadas)

---

## Identidad

- **Origen del nombre:** Michael Faraday (electricidad) y Ada Lovelace (programación).
- **Símbolo:** el anillo de inducción de Faraday. A la izquierda, tres vueltas de bobina; a la derecha, tres perforaciones como las tarjetas de la época de Ada.
- **Racha = batería.** Cinco celdas, una por día de práctica de la meta semanal. Cada celda cargada muestra la inicial del día. Sin llamas, vidas, corazones ni mascotas.
- **Progreso = circuito.** Las etapas y los pasos son nodos unidos por una pista, no un camino de burbujas.
- **Voz:** adulta, clara y breve. Se tutea. Un error es "Casi", nunca "Fallaste".

## Color

Valores originales. El usuario puede cambiar cuatro desde la app: ver "Personalización de colores".

| Rol | Hex | Variable | Uso |
|---|---|---|---|
| Principal | `#4F46E5` | `--principal` | Botón principal, enlaces, progreso. Texto blanco (6.3:1) |
| Acento | `#EA580C` | `--acento` | Solo relleno, con texto negro (5.9:1): racha y celebración |
| Fondo | `#EEF2FF` | `--fondo` | Fondo de la app |
| Texto | `#1E1B4B` | `--texto` | Texto principal (14.3:1 sobre fondo) |
| Tarjeta | `#FFFFFF` | `--tarjeta` | Superficies |
| Texto secundario | `#475569` | `--texto-2` | Ayudas y datos menores (6.8:1 sobre fondo) |
| Batería | `#4F46E5` | `--bateria` | Cuerpo de la batería. Sigue al principal mientras no se le dé color propio |
| Suave | `#E0E7FF` | `--suave` | Paneles de diagramas y elementos elegidos |
| Borde de control | `#6D72EE` | `--borde` | Contorno de opciones y campos (4.0:1 sobre blanco) |
| Acierto | `#115E59` sobre `#CCFBF1` | `--ok`, `--ok-suave` | Respuesta correcta (6.7:1) |
| Casi | `#9A3412` sobre `#FFEDD5` | `--casi`, `--casi-suave` | Respuesta por corregir (6.4:1) |
| Peligro | `#991B1B` sobre `#FEE2E2` | `--peligro`, `--peligro-suave` | **Solo** riesgo físico real en montajes (6.8:1) |

Reglas:
- El naranja `#EA580C` **nunca** es color de texto sobre fondo claro: solo llega a 3.2:1.
- El rojo se reserva para seguridad eléctrica. Equivocarse en un ejercicio no usa rojo.
- Ningún estado depende solo del color: siempre lleva icono y palabra.
- Solo modo claro en la primera versión.

## Personalización de colores

Pantalla "Apariencia" (antes "Colores"), con acceso desde el icono de paleta en Hoy (iPhone) y desde el menú lateral (Mac y Windows).

- **Se eligen cuatro:** botones y enlaces, días cargados de la racha, cuerpo de la batería y fondo. También hay seis temas listos: Far-Ada, Océano, Bosque, Ciruela, Cobre y Grafito.
- **El resto se calcula** a partir de esos cuatro. En los componentes nunca se escribe un color directo: siempre una variable.
- **Se aplica al instante** y se guarda solo. Hay "Deshacer" y "Volver al original". Viaja en la copia de progreso.
- **No se personalizan:** acierto, casi, peligro y el logo. Significan siempre lo mismo.

Correcciones automáticas, para que cualquier color sirva:

| Variable | Regla |
|---|---|
| `--sobre-principal`, `--sobre-acento` | Blanco o negro, el que llegue a 4.5:1 |
| `--enlace` | El principal, oscurecido hasta 4.5:1 sobre blanco, fondo y suave |
| `--contorno` | Si el botón no llega a 3:1 contra la tarjeta o el fondo, se le añade borde con `--enlace` |
| `--fondo` | Se aclara hasta luminancia 0.85; así se mantiene el modo claro |
| `--texto` | Casi negro con un 22 % del principal (mínimo 7:1) |
| `--celda` | La batería oscurecida o aclarada hasta 3:1 contra la celda cargada |

Comprobado el 2026-12-26 con 20 735 combinaciones, incluidos blanco, negro y amarillo puros: ninguna baja de esos mínimos.
Los avisos dicen qué se corrigió; nunca bloquean la elección.

## Tipografía

- **Títulos:** Baloo 2, 600 a 700. **Texto:** Nunito, 400 a 800. Ambas con licencia OFL.
- En la app se incluyen como archivos locales para que funcionen sin conexión.
- Escala: 14, 16, 18, 22, 28, 36 px. El texto de lectura nunca baja de 16; 14 solo para etiquetas.
- Interlineado 1.5 en texto y 1.15 en títulos. Máximo 65 caracteres por línea.
- Cifras alineadas (`tabular-nums`) en medidas y resultados. Coma decimal: `0,5 mA`.
- Espacio fijo entre número y unidad (`10&nbsp;kΩ`) y dentro de las fórmulas, para que no se partan al cambiar de línea.
- En la app, los tamaños van en `rem` para que respondan al texto ampliado del sistema.

## Forma, espacio y volumen

- **Radios:** tarjetas 24, botones 20, opciones 18, etiquetas 999.
- **Espacio:** múltiplos de 4: 4, 8, 12, 16, 20, 24, 32, 48.
- **Arcilla moderada:** una sombra exterior suave y dos interiores (luz arriba, sombra abajo). Sin borde inferior duro.

```css
--arcilla: 0 12px 28px -12px rgba(49,46,129,.30), inset 0 -4px 8px rgba(79,70,229,.08), inset 0 3px 5px #fff;
--boton: 0 10px 20px -8px rgba(49,46,129,.60), inset 0 -5px 9px rgba(30,27,75,.32), inset 0 4px 6px rgba(255,255,255,.30);
--hundido: 0 2px 4px -1px rgba(49,46,129,.35), inset 0 5px 10px rgba(30,27,75,.42), inset 0 -2px 4px rgba(255,255,255,.16);
```

## Componentes

- **Botón principal:** uno por pantalla. Alto mínimo 56. Al presionarlo baja 2 px y cambia a `--hundido`.
- **Botón secundario:** fondo blanco, texto principal, misma física.
- **Opción de respuesta:** alto mínimo 64, borde `--borde`. Elegida: fondo `--suave` y borde principal de 3 px.
- **Panel de respuesta:** primero qué pasó, luego por qué, luego el siguiente paso. En "Casi" da una pista, no la solución.
- **Preguntar a Claude:** siempre visible en ejercicios. Muestra lo que se va a copiar antes de copiarlo.
- **Aviso de riesgo:** nivel, motivo y qué hacer. Va antes de la lista de materiales.
- **Iconos:** SVG de trazo 2 px y 24 px, estilo Lucide. Nunca emojis.

## Movimiento

Ampliado el 2026-12-26: tras probar la primera lección, el usuario pidió más movimiento para mantener la atención.
**Regla principal: cada animación explica algo.** Si solo adorna, no entra.

| Momento | Qué se mueve | Qué comunica |
|---|---|---|
| Circuito cerrado | Puntos que recorren el cable del + al − | Por dónde y hacia dónde va la corriente |
| Cambiar la resistencia | La velocidad de los puntos | El doble de resistencia, la mitad de corriente |
| Hallar la falla | El circuito se repara y el LED enciende | Por qué esa era la falla |
| Cambiar de paso | Entra por la derecha; al volver, por la izquierda | Avance y retroceso |
| Cambiar de fase | "Calentamos", "Idea nueva" o "Ahora tú", 1 s | Cambio de ritmo |
| Acierto | Rebote y chispas; más grandes desde 3 seguidos | Logro |
| Ordenar bien | Los bloques se encienden uno por uno | Un programa se ejecuta en orden |
| Fin de sesión | El aro se cierra, se enciende y luego carga la celda | "Circuito cerrado" y racha |

- **Duraciones:** presionar 120 ms, cambios 200 ms, entradas 420 ms, rebote 520 ms. Entre elementos, 40 ms.
- **Curvas:** `--llegar` para lo que entra, `--rebote` para logros.
- **"Casi" no se sacude ni parpadea.** Un error no se castiga con movimiento, y perder los aciertos seguidos no se anuncia.
- **Nunca bloquea:** se puede responder sin esperar, y tocar la pantalla retira el aviso de fase.
- **Lo automático se detiene antes de 5 s** (WCAG 2.2.2). Solo sigue la corriente que la persona encendió con un toque.
- **La corriente solo se dibuja donde circula de verdad** (`src/lib/circuito.ts`), y nunca antes de responder un ejercicio.
- **Control de la persona** en Apariencia: Completas, Suaves o Ninguna. Viaja en la copia. Si el sistema pide menos movimiento, manda el sistema.
- La skill sugiere animar uno o dos elementos por vista. Las entradas escalonadas cuentan como uno; el segundo es el circuito.

## Navegación y tamaños

- **iPhone:** barra inferior con Hoy, Ruta, Taller y Progreso. **Mac y Windows:** las mismas secciones en un menú lateral.
- Zonas táctiles de 44 px o más, con 8 px de separación.
- Respetar las zonas seguras del iPhone (`env(safe-area-inset-*)`).
- Ordenar código: siempre con botones Subir y Bajar, además de arrastrar.
- Programa paso a paso: avanza solo cuando la persona toca **Siguiente**. La línea activa se marca con fondo y borde, no solo con color, y el monitor reserva su espacio para que los botones no se muevan.
- Botón de copiar: confirma en el mismo botón («Programa copiado»).
- Probar en 375, 768, 1024 y 1440 px.

## Evitar

- Modo oscuro, jerga sin explicar, emojis como iconos, texto con poco contraste.
- Rasgos de Duolingo: verde lima, búho o mascota, llama, corazones, botones planos con borde inferior grueso, camino en zigzag.
- Degradados de adorno y animaciones sin motivo.

## Lista de verificación antes de entregar

Se repasa completa en cada entrega. Estado de las maquetas, 2026-12-26:

- [x] Iconos SVG de una misma familia, sin emojis
- [x] Contraste de texto 4.5:1 o más (mínimo medido: 5.1:1); bordes de opciones y campos 3:1 o más (4.0:1)
- [x] Zonas táctiles de 44 px o más
- [x] El botón se hunde sin mover lo que lo rodea
- [x] `prefers-reduced-motion` respetado
- [x] Ningún estado comunicado solo con color
- [x] Inicio de escritorio sin desplazamiento horizontal en 375, 768, 1024 y 1440 px

Estado de la app, 2026-12-26 (Chrome, automatizado):

- [x] Todas las pantallas y la lección 1 completa en 320, 375, 768, 1024 y 1440 px, y en horizontal (667 × 375): sin desbordes, zonas táctiles de 44 px o más y texto a 4.5:1 o más
- [x] Texto al 200 % en 375 px sin cortes ni desbordes
- [x] Foco visible, no tapado por barras fijas, retenido en el panel de dudas y devuelto al cerrar
- [x] Sin rebote cuando el sistema pide menos movimiento
- [x] Abre y completa una lección con el servidor apagado; el navegador la reconoce como instalable

Pendiente, necesita un iPhone o un Mac con lector de pantalla:

- [ ] Zonas seguras del iPhone con la app instalada
- [ ] Compartir e importar la copia en iPhone
- [ ] Lectura con VoiceOver
- [ ] Safari en Mac y en iPhone

## Decisiones tomadas al construir

- **Tres opciones van en una columna;** solo cuatro opciones cortas usan dos. Así ninguna queda suelta.
- **"Ver la solución"** aparece desde el segundo intento: primero la pista, sin dejar a nadie atascado.
- **Avisos flotantes:** solo para acciones que se pueden deshacer o que cambian de lugar. Lo demás se confirma junto al botón, para no tapar controles.
- **Reto de riesgo bajo:** tarjeta neutra con escudo. El rojo sigue reservado para peligro real.
- **Primera semana:** la meta es de los días que quedan, hasta 5, y se explica en pantalla.

## Cambios sobre lo generado

| La skill propuso | Quedó | Motivo |
|---|---|---|
| Comic Neue para texto | Nunito | Lo pide el encargo |
| Botón principal naranja | Índigo `#4F46E5` | El encargo define el índigo como principal y el naranja como acento |
| Tarjetas `#EEF2FF` | `#FFFFFF` | Lo pide el encargo |
| Estructura de página de ventas | Navegación de app | Far-Ada no vende nada |
| Radios de 8 y 12 px, sombras planas | Radios de 18 a 24 y arcilla | Coherencia con claymorphism |
| Bordes gruesos y aspecto de juguete | Arcilla moderada | Es para adultos |
| Colores fijos | Cuatro colores editables desde la app | Lo pidió el usuario el 2026-12-26 |
| Batería azul oscuro | Batería del color de los botones | La cambió el usuario en la maqueta |
| Rojo para errores | Naranja suave, "Casi" | Sin castigos; el rojo queda para riesgo eléctrico |
