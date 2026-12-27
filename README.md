# Far-Ada

Aprende electrónica, Arduino y software un poco cada día, desde cero y en español.
El nombre honra a Michael Faraday y Ada Lovelace.

**En construcción:** están listas las etapas 1 y 2 de 6.

Funciona sin conexión, sin cuentas y sin servidores: el progreso vive en cada equipo.

## Usarla en este computador

```bash
npm install
npm run build
npm run preview
```

Abre http://localhost:4173. Lo que practiques ahí se queda en esa dirección: para llevarlo a la app
publicada, usa **Progreso → Exportar copia** y luego **Importar copia**.

## Dónde está cada cosa

| Carpeta | Qué contiene |
|---|---|
| `contenido/lecciones/` | Una lección por archivo JSON |
| `contenido/retos/` | Retos físicos, con riesgo y materiales |
| `contenido/kit.json` | Catálogo de componentes, sin cantidades. Lo que tiene cada persona se guarda en su equipo |
| `contenido/ruta.json` | Las seis etapas |
| `src/lib/` | Reglas: racha, repaso, corrección, copias, colores |
| `src/pantallas/`, `src/componentes/` | Lo que se ve |
| `pruebas/` | Comprobaciones automáticas |
| `design-system/far-ada/MASTER.md` | Reglas de diseño |
| `docs/cuidados.md` | Reglas de seguridad para lecciones y retos |
| `docs/ideas.md` | Ideas para más adelante |

## Agregar o corregir una lección

1. Copia un archivo de `contenido/lecciones/`, cambia `id`, `orden` y el contenido. La app lo detecta sola.
2. No cambies el `id` de un ejercicio ya usado: el repaso lo usa para recordar tu avance.
3. Ejecuta `npm run revisar`. Recalcula cada resultado, comprueba que haya una sola respuesta correcta
   y que cada error tenga su explicación y su pista.

En los ejercicios numéricos se guardan los datos y la fórmula, nunca el resultado escrito a mano.

Para que un circuito se repare a la vista al hallar la falla, agrega `diagramaBien` junto a `diagrama`.

Hay cuatro tipos de diagrama: `circuito` (un camino), `ramas` (paralelo y mixto), `divisor` (con salida, LDR o potenciómetro) y `agua`. En los ejercicios de calcular, `pasos` guarda valores intermedios para mostrarlos en la explicación.

## Cómo funcionan las reglas

- **Racha:** suma los días practicados mientras cada semana (de lunes a domingo) llegue a 5. La primera
  semana pide solo los días que quedaban. Un reto físico también cuenta como día.
- **Repaso:** usa FSRS. Lo que fallas vuelve pronto; lo que aciertas se va alejando. Máximo 8 por sesión.
- **Copias:** al importar se unen los dos avances. En kit, colores y animaciones gana el cambio más reciente.

## Publicación

Cada cambio que llega a `main` pasa las pruebas y se publica solo en GitHub Pages (`.github/workflows/publicar.yml`).

## Seguridad

Los montajes usan solo USB o batería, nunca la red eléctrica. Far-Ada es material de aprendizaje: no es un aparato
médico ni reemplaza la supervisión de una persona con experiencia.

## Licencias

Este proyecto aún no tiene licencia de reutilización; se decidirá antes de aceptar aportes.

Baloo 2 y Nunito: SIL Open Font License. Svelte, Vite, ts-fsrs e idb: licencias libres.
Los textos de las lecciones son propios; las fuentes enlazadas pertenecen a sus autores.
