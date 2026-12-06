# Cartas 99 · Rediseño (ilustraciones y brillo vivo) — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Las 20 Cartas 99 se ven como el premio mayor de RIVAL. Cada una lleva una ilustración, un aura viva, un brillo holográfico y un marco dorado que siguen la inclinación del teléfono, como las Prodigio. Además aparecen en la pantalla «Cartas 99» y en la vitrina.

**Architecture:**
- Un `<Canvas>` de Skia por carta, en coordenadas 280 × 400 y recortado con `cardPath`.
- Capas, de atrás hacia adelante:
  1. aura (SkSL);
  2. ilustración JPG en modo «screen»;
  3. brillo holográfico (SkSL que lee la ilustración);
  4. marco dorado;
  5. datos en texto de Skia;
  6. barrido de luz.
- El movimiento reutiliza `useLiveMotion`, `useStillMotion` y `GlintLayer` de `src/ui/prodigy/`. La carta viva y la quieta siguen el patrón de `ProdigyFrame`.

**Tech Stack:** Expo 58, React Native, TypeScript estricto, `@shopify/react-native-skia` 2.14, Reanimated 4.7, jest (CanvasKit) y `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-06-cartas-99-rediseno-design.md`. Se apoya en `docs/superpowers/specs/2026-12-02-cartas-99-design.md` y en `docs/prodigios-componentes.md`.
- Este plan reemplaza las Tareas 1 a 3 de `docs/superpowers/plans/2026-12-06-cartas-99-parte-3-app.md`.
- La Tarea 4 de ese plan (la pantalla de prueba, commit `4b16563`) se conserva.
- Sus Tareas 5 y 6 pasan a este plan como Tareas 5 y 7.

## Global Constraints

- **Archivos y tipos:** máximo 150 líneas por archivo de código, cero `any` e `import type` para tipos. Nunca HTTP en una vista.
- **Idioma:** español en lo que ve el usuario y en los comentarios; inglés en identificadores y commits. Los commits terminan con `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Contenido:** nunca nombres reales, caras reconocibles, números de camiseta, escudos, marcas ni personajes registrados.
- **Sin «99» en la carta:** ni la insignia ni la línea «CARTA 99».
- **Textos:**
  - La media y la sigla de la posición van arriba a la izquierda y son chicas. Siglas: GK → `POR`, DEF → `DEF`, MID → `MED`, FWD → `DEL`.
  - El nombre de la carta va en mayúsculas abajo, sobre una placa oscura en degradado. Mide como mucho 200 de ancho (sobre 280): si no cabe, se achica.
  - Si la media es `null`, no se dibuja ni «0» ni «null».
- **Movimiento:**
  - Solo la carta viva usa `useClock` y `useAnimatedSensor` (a través de `useLiveMotion`).
  - Con `still` o con «reducir movimiento», la carta usa `useStillMotion` y no se registra nada por fotograma.
  - Hay una sola carta viva a la vez en cada pantalla.
- **Ilustraciones:**
  - Fuente: `docs/design/cartas99/ilustraciones/<nombre>.png` (896 × 1200, fondo negro).
  - En la app: `mobile/assets/cartas99/<nombre>.jpg` a 600 × 800, calidad 85.
  - Se generan con `mobile/scripts/cards99Images.mjs`. Ruling: JPG en lugar del WebP de la especificación, porque en esta máquina no hay codificador WebP. Con fondo negro y mezcla «screen» no hace falta transparencia, y el peso es parecido.
- **No se commitean:** `.superpowers/` ni archivos de credenciales.

## Review Focus

1. **Carta sin ilustración** (14 de las 20 por ahora, o un código nuevo): se dibujan el aura, el marco y el nombre sin figura, y nada se rompe. Lo prueba la Tarea 3.
2. **El nombre más largo** («LA TORTUGA GUERRERA») cabe en 200 de ancho. Lo prueba la Tarea 3, con `titleFontSize`.
3. **Cuadrícula de 20 cartas:** ninguna usa el reloj ni el sensor; solo la carta abierta está viva. Lo prueba la Tarea 5.
4. **«Reducir movimiento» activado:** la carta grande queda quieta. Lo prueba la Tarea 3.
5. **Vitrina con un C99 sin datos en la app:** se ve la carta normal. Lo prueba la Tarea 5.

---

### Task 1: Datos de cada carta e imágenes; se quita el dibujo anterior

**Files:**
- Create: `mobile/scripts/cards99Images.mjs`
  - Usa `jimp-compact`, que ya está en `node_modules`.
  - Lee los PNG de `docs/design/cartas99/ilustraciones/` y escribe `mobile/assets/cartas99/<nombre>.jpg` a 600 × 800, calidad 85.
  - Imprime los archivos escritos.
- Create: `mobile/src/ui/cards99/look.ts` y `mobile/src/ui/cards99/images.ts`
- Delete:
  - `mobile/scripts/cards99Art.mjs`, `mobile/src/ui/cards99/art/`, `artTypes.ts`, `artPaths.ts`, `textureShader.ts`, `Card99Canvas.tsx` y `Card99Face.tsx`;
  - sus pruebas: `mobile/tests/cards99Art.test.ts`, `mobile/__tests__/Card99Canvas.test.tsx` y `mobile/__tests__/Card99Face.test.tsx`;
  - la entrada de `cards99Art.test.ts` en `package.json`.
- Modify: `mobile/src/ui/screens/Cards99PreviewScreen.tsx`. Mientras no exista la carta nueva (Tarea 3), muestra por carta su nombre y si tiene imagen.
- Test: `mobile/tests/cards99Look.test.ts` (agregarlo a `npm test`)

**Interfaces:**
- Produces:
  ```ts
  // look.ts (sin React; importable desde node --test)
  export type Motif = 'BRASAS' | 'POLVO' | 'CHISPAS' | 'BURBUJAS' | 'NIEBLA';
  export interface Card99Look {
    title: string;                 // 'El León'
    position: 'GK' | 'DEF' | 'MID' | 'FWD';
    c0: string; c1: string; c2: string; // '#RRGGBB': profundo, principal, luz
    motif: Motif;
  }
  export const CARD99_LOOK: Record<string, Card99Look>; // las 20, por código 'C99_LEON'
  export const DEFAULT_LOOK: Omit<Card99Look, 'title' | 'position'>; // c0 '#0A0A12', c1 '#3A2A0A', c2 '#F7D774', 'POLVO'
  export const lookFor: (code: string) => Card99Look | null;
  // images.ts
  export const CARD99_IMAGES: Partial<Record<string, number>>; // require('../../../assets/cartas99/leon.jpg')…
  ```
- **Valores de la tabla:**
  - `title` y `position` se copian de los `CARD99_ART` actuales antes de borrarlos.
  - Colores: `c0` = `top`, `c1` = `bottom`, `c2` = `glow`.
  - Motivos:
    - BRASAS: León, Gladiador, Cañón y Rinoceronte.
    - BURBUJAS: Pulpo.
    - CHISPAS: Androide, Arquitecto y Francotirador.
    - NIEBLA: Ajedrecista, Alien y Tortuga.
    - POLVO: las demás (Gigante, Ángel, Coloso, Colibrí, Metrónomo, Cabra, Mago, Faraón y Lobo).
- `CARD99_IMAGES` tiene solo las 6 que existen: León, Cabra, Androide, Lobo, Pulpo y Tortuga.

- [ ] **Paso 1: Prueba que falla** (`tests/cards99Look.test.ts`)

```ts
test('las 20 cartas tienen datos', () => {
  assert.equal(Object.keys(CARD99_LOOK).length, 20);
  for (const [code, l] of Object.entries(CARD99_LOOK)) {
    assert.match(code, /^C99_[A-Z]+$/);
    for (const c of [l.c0, l.c1, l.c2]) assert.match(c, /^#[0-9A-F]{6}$/i);
    assert.ok(['BRASAS', 'POLVO', 'CHISPAS', 'BURBUJAS', 'NIEBLA'].includes(l.motif));
    assert.doesNotMatch(l.title, /99/);
  }
  assert.deepEqual([CARD99_LOOK.C99_LEON?.title, CARD99_LOOK.C99_LEON?.position, CARD99_LOOK.C99_LEON?.motif],
    ['El León', 'DEF', 'BRASAS']);
  assert.equal(lookFor('C99_NUEVA'), null);
});
test('cada imagen de la app sale de una ilustración aprobada', () => {
  for (const name of ['leon', 'cabra', 'androide', 'lobo', 'pulpo', 'tortuga'])
    assert.ok(existsSync(`assets/cartas99/${name}.jpg`), name);
});
```

- [ ] **Paso 2:** `cd mobile && node --experimental-strip-types --test tests/cards99Look.test.ts`. Expected: FAIL, porque no se encuentra el módulo.
- [ ] **Paso 3:** escribir `look.ts`, el script y `images.ts`, correr `node scripts/cards99Images.mjs` y borrar los archivos de la lista.
- [ ] **Paso 4:** `npx tsc --noEmit && npm test`. Expected: PASS, sin pruebas de los archivos borrados.
- [ ] **Paso 5: Commit** — `Replace the 99 card art with illustrations and a look table`

---

### Task 2: Sombreadores del aura y del brillo, y marco dorado

**Files:**
- Create: `mobile/src/ui/cards99/shaders/aura.ts`, `mobile/src/ui/cards99/shaders/holo.ts`, `mobile/src/ui/cards99/frame.ts`
- Test: `mobile/__tests__/Card99Shaders.test.tsx`

**Interfaces:**
- Consumes: `Motif` (Tarea 1) y `CARD_UNIFORMS`/`COMMON` de `src/ui/prodigy/shaders/common.ts` (`time`, `resolution`, `tilt` más `noise`, `fbm` y `TAU`).
- Produces:
  ```ts
  export const AURA_SKSL: string;  // uniforms: CARD_UNIFORMS + c0, c1, c2 (half4) + motif (float)
  export const MOTIF_INDEX: Record<Motif, number>; // BRASAS 0, POLVO 1, CHISPAS 2, BURBUJAS 3, NIEBLA 4
  export const HOLO_SKSL: string;  // CARD_UNIFORMS + c2 + `uniform shader image;`
  export const GOLD_SHEEN_SKSL: string; // el `sheen` de las Prodigio con oro fijo; sin ignite
  export const framePaths: () => { outer: string; inner: string; ornaments: string }; // en el viewBox 280×400
  ```
- **Aura:**
  - Degradado vertical de c0 a c1, más una nebulosa lenta con una sola `fbm` que se aleja un poco con la inclinación.
  - Encima, el motivo, elegido con `motif`:
    - brasas que suben y parpadean;
    - polvo dorado que flota;
    - chispas cortas eléctricas;
    - burbujas que suben;
    - niebla que se desliza.
  - Las partículas van en el color c2.
  - Usa como mucho 2 `fbm` por píxel.
- **Brillo holográfico:**
  - Bandas finas en diagonal, mezcla de dorado y arcoíris. Su fase es `dot(uv, dir) + tilt.x*0.9 - tilt.y*0.7 + time*0.03`.
  - La fuerza se multiplica por la luminancia de `image.eval(xy)`, así que brilla sobre la figura y casi nada sobre el negro.
  - Devuelve un color premultiplicado para mezclarlo en «plus» con un alfa de 0,35 como máximo.
- **Marco:**
  - `outer` es `cardPath(280, 400)`.
  - `inner` es el mismo escudo con 9 de margen hacia adentro.
  - `ornaments` son filigranas en las 4 esquinas superiores e inferiores y en la punta. Diseño propio, simétrico, de no más de 30 × 30 cada uno.

- [ ] **Paso 1: Prueba que falla**

```tsx
test('los sombreadores compilan', () => {
  for (const sksl of [AURA_SKSL, HOLO_SKSL, GOLD_SHEEN_SKSL]) expect(Skia.RuntimeEffect.Make(sksl)).not.toBeNull();
});
test('el aura declara c0, c1, c2, motif, time, resolution y tilt; el brillo, la imagen', () => {
  const names = (s: string) => { const e = Skia.RuntimeEffect.Make(s)!;
    return Array.from({ length: e.getUniformCount() }, (_, i) => e.getUniformName(i)); };
  expect(names(AURA_SKSL)).toEqual(expect.arrayContaining(['c0', 'c1', 'c2', 'motif', 'time', 'resolution', 'tilt']));
  expect(HOLO_SKSL).toMatch(/uniform shader image/);
  expect(Object.values(MOTIF_INDEX)).toEqual([0, 1, 2, 3, 4]);
});
test('los caminos del marco se interpretan', () => {
  const f = framePaths();
  for (const d of [f.outer, f.inner, f.ornaments]) expect(Skia.Path.MakeFromSVGString(d)).not.toBeNull();
});
```

- [ ] **Paso 2:** `npx jest __tests__/Card99Shaders.test.tsx`. Expected: FAIL.
- [ ] **Paso 3:** implementar. **Paso 4:** la prueba pasa y `npx tsc --noEmit` no da errores.
- [ ] **Paso 5: Commit** — `Add the 99 card aura, holo shine and gold frame`

---

### Task 3: La carta completa, viva y quieta

**Files:**
- Create:
  - `mobile/src/domain/cards99Face.ts`: `POSITION_ABBR` y `titleFontSize`, sin React.
  - `mobile/src/ui/cards99/Card99Canvas.tsx`: las capas.
  - `mobile/src/ui/cards99/Card99Text.tsx`: los datos, en texto de Skia.
  - `mobile/src/ui/cards99/Card99Card.tsx`: la carta pública, viva o quieta, con el giro 3D.
- Test: `mobile/tests/cards99.test.ts` (agregar) y `mobile/__tests__/Card99Card.test.tsx`

**Interfaces:**
- Consumes: Tareas 1 y 2; `useLiveMotion`, `useStillMotion`, `CardMotion` y `GlintLayer` de `src/ui/prodigy/`; `cardPath`.
- Produces:
  ```ts
  // domain/cards99Face.ts
  export const POSITION_ABBR: Record<Position99, string>; // GK 'POR', DEF 'DEF', MID 'MED', FWD 'DEL'
  export const titleFontSize: (measure: (size: number) => number, max?: number, start?: number, min?: number) => number;
  //   max 200, start 22, min 12: el mayor tamaño entero ≤ start cuyo ancho medido ≤ max; nunca menos que min
  // ui/cards99/Card99Card.tsx
  export function Card99Card(props: {
    code: string; title: string; position: Position99; media: number | null;
    width?: number;   // por omisión 280; alto = width·400/280
    still?: boolean;
  }): JSX.Element;
  ```
- **Capas (en `Card99Canvas`, todo en el viewBox):**
  - aura con `fill`;
  - imagen con `blendMode="screen"`, a 280 × 373 desde y = 0, con 8 px de paralaje por rad;
  - brillo con `blendMode="plus"`;
  - marco: `outer` con trazo `#05060A` de 12; `outer`/`inner` y `ornaments` con `GOLD_SHEEN`;
  - placa: rect 0,290 → 280,400 en degradado de `#05060A00` a `#05060AE6`;
  - `Card99Text`;
  - `GlintLayer`.
- **Texto:** la media en 30/900 en (26, 52); la sigla en 14/800 en (28, 70); el título en `titleFontSize` centrado en y 352, con contorno oscuro como en `DataLayer`. Fuente: la misma `FAMILY` de `DataLayer`.
- **Sin imagen** (`CARD99_IMAGES[code]` no existe): no se pintan la imagen ni el brillo. Si no hay look (`lookFor(code)` da `null`), se usa `DEFAULT_LOOK`.
- **Accesibilidad:** el `accessibilityLabel` es `Carta 99 ${title}` y, si hay media, `, media ${media}`. El lienzo es el único elemento con ese nombre.

- [ ] **Paso 1: Pruebas que fallan**

```ts
// tests/cards99.test.ts
test('titleFontSize achica hasta que cabe en 200', () => {
  const w = (chars: number) => (size: number) => chars * size * 0.62;
  assert.equal(titleFontSize(w(7)), 22);          // EL LEÓN
  assert.ok(w(19)(titleFontSize(w(19))) <= 200);  // LA TORTUGA GUERRERA
  assert.equal(titleFontSize(() => 999), 12);     // nunca menos que el mínimo
  assert.deepEqual(POSITION_ABBR, { GK: 'POR', DEF: 'DEF', MID: 'MED', FWD: 'DEL' });
});
```
```tsx
// __tests__/Card99Card.test.tsx: spy de useClock y de useAnimatedSensor, como en LegendStill.test.tsx
test('la carta quieta no usa reloj ni sensor', …);            // <Card99Card … still /> → ninguno llamado
test('con reducir movimiento la carta grande queda quieta', …); // mock useReducedMotion → true, sin still → ninguno llamado
test('la carta viva usa reloj y sensor', …);
test('etiqueta con y sin media', …);                         // 'Carta 99 El León, media 91' / 'Carta 99 El León'
test('sin ilustración ni datos igual se dibuja', …);         // code 'C99_NUEVA' y 'C99_GIGANTE' renderizan sin lanzar
test('no aparece ningún 99 en el texto', …);                 // queryByText(/99/) es null en las 20
```

- [ ] **Paso 2:** correr. Expected: FAIL. **Paso 3:** implementar. **Paso 4:** `npx tsc --noEmit && npm test` → PASS.
- [ ] **Paso 5: Commit** — `Draw the live 99 card with illustration, shine and frame`

---

### Task 4: Pantalla de prueba con la carta nueva y revisión del dueño

**Files:**
- Modify: `mobile/src/ui/screens/Cards99PreviewScreen.tsx`
- Test: `mobile/__tests__/Cards99Screen.test.tsx` (ajustar la prueba de la vista previa)

**Interfaces:**
- Consumes: `Card99Card`, `CARD99_LOOK` y `CARD99_IMAGES`.
- **Pantalla:**
  - Arriba, una carta viva a 300 de ancho: la elegida, que al principio es la primera con imagen.
  - Debajo, las 20 quietas a 100 de ancho en 3 columnas, en el orden de `CARD99_LOOK`, primero las que tienen imagen.
  - Al tocar una quieta, esa pasa a ser la viva.
  - Media de muestra: POR 90, DEF 91, MED 92, DEL 93.

- [ ] **Paso 1: Prueba:** 20 etiquetas «Carta 99 …». Al tocar «Carta 99 El Lobo, media 93», la carta grande pasa a ser El Lobo. Solo una carta llama a `useClock`.
- [ ] **Paso 2–4:** RED, implementar y GREEN con `npx tsc --noEmit && npm test`.
- [ ] **Paso 5: Commit** — `Show the redesigned 99 cards on the test screen`
- [ ] **Paso 6: Revisión en el iPhone (dueño).**
  - Backend en la pestaña c38 y Expo en c39, con `EXPO_PUBLIC_API_URL`.
  - El dueño revisa el aura, la figura, el brillo al inclinar, el marco y los textos de las 6 con imagen.
  - Los cambios se piden y se hacen antes de seguir. No se pasa a la Tarea 5 sin su «está bien».

---

### Task 8: Siluetas negras en lugar de ilustraciones (cambio pedido en la revisión del iPhone)

Va después de la Tarea 4 y antes de la Tarea 5. Ver «Cambio del 06/12» en la especificación.

**Files:**
- Modify: `mobile/scripts/cards99Images.mjs`.
  - Lee `docs/design/cartas99/siluetas/*.png`: las 20, de 960 × 1280, negro sobre blanco y en escala de grises.
  - Escribe `mobile/assets/cartas99/<nombre>.png` a 480 × 640, con color `#0A0703` y alfa = 255 − luminancia.
- Delete: los 6 `mobile/assets/cartas99/*.jpg`.
- Modify: `mobile/src/ui/cards99/images.ts`.
  - Tiene las 20 entradas `C99_<CODIGO>` → `require('../../../assets/cartas99/<nombre>.png')`. El nombre es el código sin `C99_` y en minúsculas.
  - Sigue siendo `Partial`, para los códigos nuevos.
- Modify: `mobile/src/ui/cards99/look.ts`. El Coloso pasa a c0 `#1E1D1A`, c1 `#9C988F` y c2 `#E4E1DA`.
- Modify: `mobile/src/ui/cards99/Card99Canvas.tsx` (capas de la figura).
- Modify: `mobile/src/ui/cards99/shaders/holo.ts`. La fuerza usa `image.eval(xy).a` en lugar de la luminancia, y se actualiza el comentario.
- Modify: `docs/design/cartas99/ilustraciones/prompts.md`. Se agrega una línea arriba: «Reemplazadas por `../siluetas/` (06/12)».
- Test: `mobile/tests/cards99Look.test.ts` y `mobile/__tests__/Card99Shaders.test.tsx`.

**Capas de la figura en `Card99Canvas`** (todas dentro del grupo con paralaje):
- `FIG = { x: 54, y: 56, width: 172, height: 229 }`.
- Primero, el resplandor: la imagen en `FIG`, teñida de c2 (`BlendColor` en modo `srcIn`), con `Blur` de 5 y opacidad 0,85.
- Después, la silueta: la imagen en `FIG`, tal cual y sin `screen`.
- Por último, el brillo: un `Rect` igual a `FIG`, en modo `plus`, con `HOLO_SKSL` y la imagen como `ImageShader` en `FIG`.
- Se quitan `ART_H` y el modo `screen`.

- [ ] **Paso 1: Pruebas que fallan**
  - `tests/cards99Look.test.ts`:
    - cada código de `CARD99_LOOK` tiene su entrada en `CARD99_IMAGES` (20 de 20);
    - el c0 del Coloso es `#1E1D1A`.
  - `Card99Shaders.test.tsx`: `HOLO_SKSL` usa el `.a` de `image.eval` y ya no contiene `0.587` (la luminancia).
- [ ] **Paso 2:** correr. Resultado esperado: FAIL.
- [ ] **Paso 3:** implementar y correr `node scripts/cards99Images.mjs`.
- [ ] **Paso 4:** `npx tsc --noEmit && npm test` en `mobile/`. Resultado esperado: PASS.
- [ ] **Paso 5: Commit** con el mensaje `Draw the 99 cards as black silhouettes from Figma`. Incluye `docs/design/cartas99/siluetas/` y los cambios en la especificación y en el plan.
- [ ] **Paso 6:** revisión del dueño en el iPhone, como en el Paso 6 de la Tarea 4.

---

### Task 5: Cuadrícula «Cartas 99» y vitrina (del plan anterior, Tarea 5, adaptada)

**Files:**
- Create: `mobile/src/ui/cards99/Card99Tile.tsx`
- Modify:
  - `mobile/src/ui/screens/Cards99Screen.tsx`;
  - `mobile/src/domain/eventModels.ts` (`Showcase.kind` suma `'C99'`);
  - `mobile/src/domain/showcaseModels.ts`;
  - `mobile/src/ui/components/ShowcaseFront.tsx`;
  - `mobile/src/ui/screens/ShowcaseScreen.tsx` (prop `cards99`);
  - `mobile/src/app/CoachFlow.tsx` (`ShowcaseRoute` carga `useCards99`).
- Test: `mobile/tests/cards99.test.ts`, `mobile/__tests__/Cards99Screen.test.tsx` y `mobile/__tests__/Card99Showcase.test.tsx`

**Interfaces:**
- Consumes: `Card99Card` y `lookFor`.
- Produces:
  - `showcaseOptions(p, legends, prodigies, karma, cards99: Card99[] = [])`. Suma una opción `{ kind: 'C99', ref: code, title, showcase: { kind: 'C99', ref: code, event: null } }` por cada carta con `earned_at`.
  - `Card99Tile({ card, media, own, open, onPress })`.
- **Cuadrícula:**
  - Por grupo, 2 columnas de cartas quietas a 150 de ancho. Debajo de cada una: «n de 10», «Ganada el …» y «No es de tu/su posición».
  - Opacidad: 1 si está ganada; 0,55 si es de su posición y no está ganada; 0,3 si es de otra posición.
  - Al tocar una carta, encima de su grupo se abre la carta grande viva a 280 con sus objetivos (`Card99Goals`) debajo. Solo hay una abierta a la vez.
  - Se conserva el botón «Ver las 20 (prueba)» de `__DEV__` hasta la Tarea 7.
- **Vitrina:** `ShowcaseFront` dibuja `<Card99Card>` dentro de `Fit w={280} h={400}` cuando `kind === 'C99' && lookFor(ref)`. Usa la media de `face.media`, el título y la posición del look, y `still` igual que las demás. Si no hay look, cae a la carta normal.

- [ ] **Paso 1: Pruebas que fallan:**
  - `la vitrina ofrece solo las Cartas 99 ganadas` (node);
  - `cada carta de la cuadrícula está quieta y muestra su estado` (ningún `useClock` sin abrir; «3 de 10»; «No es de tu posición»);
  - `al abrir una carta queda una sola viva`;
  - `la vitrina C99 dibuja la carta con la media de la ficha` (`'Carta 99 El León, media 80'`);
  - `una vitrina C99 desconocida cae a la carta normal`.
- [ ] **Paso 2–4:** RED, implementar y GREEN (`npx tsc --noEmit && npm test`).
- [ ] **Paso 5: Commit** — `Show the 99 cards in their screen and in the showcase`

---

### Task 6: Las 14 ilustraciones restantes (las hace el controlador, con créditos del dueño)

- **Requisito:** el dueño recargó créditos en Higgsfield (unos 21, a 1,5 cada una).
- **Por cada carta:**
  - se genera con el mismo modelo y el mismo estilo de `docs/design/cartas99/ilustraciones/prompts.md`, siguiendo la figura aprobada en la especificación;
  - el dueño revisa el lote;
  - se agrega la fila a `prompts.md`;
  - se corre `node scripts/cards99Images.mjs` y se suma a `CARD99_IMAGES`.
- La prueba de `cards99Look.test.ts` pasa a exigir las 20 imágenes.
- **Commit** — `Add the remaining 99 card illustrations`

---

### Task 7: Cierre (del plan anterior, Tarea 6)

- Quitar `Cards99PreviewScreen`, la ruta `cards99Preview`, el botón y sus pruebas.
- `cd mobile && npx tsc --noEmit && npm test` → PASS. Se anotan las cuentas.
- Revisión final en el iPhone de la cuadrícula y de la vitrina, con una carta ganada simulada en `rival_phone.db` [SIMULACIÓN]. Antes se respalda la base y al terminar se deshace.
- Escribir `docs/sprint-48.md` con el formato de `docs/sprint-47.md` y las etiquetas de evidencia.
- **Commit** — `Remove the 99 test screen and document Sprint 48`
