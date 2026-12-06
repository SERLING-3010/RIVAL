# Cartas 99 · Parte 3: las cartas en la app — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> **Reemplazado en parte (06/12/2026):** las Tareas 1 a 3 quedan sin efecto por el rediseño (`docs/superpowers/plans/2026-12-06-cartas-99-rediseno.md`). Las Tareas 5 y 6 continúan allí.

**Goal:** Las 20 Cartas 99 aprobadas en el lienzo se ven en la app tal como se aprobaron. Aparecen en la pantalla «Cartas 99» y en la vitrina (`C99`). El dueño las revisa en el iPhone con una pantalla de prueba.

**Architecture:**
- Un script de Node lee los 20 SVG aprobados (`docs/design/cartas99/c99_*.svg`), que son la única fuente del arte, y genera un archivo TypeScript por carta con su paleta, su textura y las capas de la silueta como caminos.
- La carta se dibuja con Skia en un lienzo quieto, sin reloj, dentro del escudo de las láminas (`cardPath`). Lleva, en orden:
  - el degradado de fondo;
  - la textura de un sombreador SkSL;
  - el brillo;
  - la silueta como vectores;
  - la placa del nombre;
  - el marco dorado.
- Encima van los textos en React Native, como `LegendCard`.

**Tech Stack:** Expo 58, React Native, TypeScript estricto, `@shopify/react-native-skia` 2.14, jest (con CanvasKit) y `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-02-cartas-99-design.md`. Se apoya en la Parte 2:
- `GET /api/v1/users/{id}/cartas99` → `Cards99Page`;
- la vitrina del backend ya acepta `C99:<code>` si la carta está ganada (`showcase_service.KINDS`).

## Global Constraints

- **Archivos y tipos:** máximo 150 líneas por archivo de código, cero `any` e `import type` para tipos.
- **Capas:** `src/domain/` (sin React), `src/ui/` (dibujo) y `src/app/` (rutas). Nunca HTTP en una vista.
- **Idioma:** español en lo que ve el usuario y en la documentación; inglés en identificadores y commits. Los commits terminan con `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Sin animación** (spec): el lienzo de la carta nunca llama a `useClock` y no hay brillos que recorran la carta.
- **Fuente única del arte:** `docs/design/cartas99/*.svg`, aprobados por el dueño. El arte se regenera con el script y no se edita a mano. Si hay que cambiar un dibujo, se cambia el SVG en el lienzo, el dueño lo aprueba y se vuelve a correr el script.
- **Contenido:** nunca nombres reales, números, caras, escudos ni marcas. La placa dice el título de la carta en mayúsculas («EL LEÓN») y debajo «CARTA 99».
- **Sigla de la posición:** GK → `POR`, DEF → `DEF`, MID → `MED`, FWD → `DEL`.
- **Medidas del diseño:** viewBox 280 × 400 con el escudo `M40 10 H240 L270 40 V300 Q270 330 240 345 L140 392 L40 345 Q10 330 10 300 V40 Z`, que es el mismo `cardPath` de `src/ui/legend/cardPath.ts`.
  - Placa: rectángulo `0,300 → 280,400` en `#05060A`, opacidad 0,78, dentro del escudo.
  - Marco: el escudo con trazo `#05060A` de 9 y encima trazo dorado de 4. El dorado es un degradado diagonal `#FFF1B8` 0 · `#D4A73A` 0,45 · `#8A6418` 0,7 · `#F7D774` 1.
  - Insignia: círculo (234, 50) de radio 20, relleno `#05060A`, trazo dorado de 3, con «99» en `#F7D774`.
- **No se commitean:** `.superpowers/` ni archivos de credenciales.

## Review Focus

1. **Una carta que llega del backend sin arte en la app** (un código nuevo o una app vieja): la lista muestra un mosaico de texto con el título, y la vitrina cae a la carta normal. Nada se rompe. Lo prueban las Tareas 4 y 5.
2. **Media desconocida** (cargando, error o la página de otro jugador sin ficha): la carta no muestra «0» ni «null»; el hueco de la media queda vacío. Lo prueba la Tarea 3.
3. **Títulos largos a ancho chico** («La Tortuga Guerrera» o «El Francotirador» a 150 de ancho): el título cabe en una línea dentro de la placa. Lo prueba la Tarea 3.
4. **Veinte lienzos Skia en una sola pantalla:** ninguno se suscribe al reloj, y cada camino se interpreta una sola vez por código, no en cada render. Lo prueba la Tarea 2.
5. **Capas SVG sin `fill`** (por ejemplo `<path stroke=… stroke-width=2>`): en SVG se rellenan de negro, y el script debe conservar eso para que la silueta salga igual que en el lienzo. Lo prueba la Tarea 1.

---

### Task 1: Arte generado desde los SVG aprobados

**Files:**
- Create: `mobile/scripts/cards99Art.mjs` (script de Node sin dependencias; lo corre quien regenera)
- Create: `mobile/src/ui/cards99/artTypes.ts`
- Create (generados): `mobile/src/ui/cards99/art/<nombre>.ts` ×20 y `mobile/src/ui/cards99/art/index.ts`
- Test: `mobile/tests/cards99Art.test.ts` (agregarlo a la lista de `npm test` en `package.json`)

**Interfaces:**
- Produces:
  ```ts
  // artTypes.ts
  export type Matrix = [number, number, number, number, number, number]; // a b c d e f de SVG
  export interface ArtLayer {
    d: string;                 // camino SVG; círculos, elipses y rects ya convertidos a camino
    fill: string | null;       // '#RRGGBB'; null = sin relleno
    stroke: string | null;
    strokeWidth: number;       // 0 si no hay trazo
    opacity: number;           // la propia por la de sus grupos, ya multiplicadas
    cap: 'butt' | 'round';
    dash: number[] | null;
    evenOdd: boolean;
    matrix: Matrix | null;     // transform de sus grupos, ya compuesto; null = identidad
  }
  export interface Card99Art {
    code: string;              // 'C99_LEON'
    title: string;             // 'El León', del aria-label «Carta 99 El León»
    position: 'GK' | 'DEF' | 'MID' | 'FWD'; // de la sigla POR/DEF/MED/DEL del SVG
    top: string; bottom: string;       // stops del degradado de fondo
    tint: [number, number, number];    // RGB 0–1 de la textura (feColorMatrix)
    freq: [number, number];            // baseFrequency (x, y); un valor → los dos iguales
    octaves: number;
    seed: number;
    glow: string;                      // color del brillo radial (opacidad 0,32 en el centro)
    layers: ArtLayer[];                // la silueta, en orden de pintado
  }
  // art/index.ts
  export const CARD99_ART: Record<string, Card99Art>;
  export const hasArt: (code: string) => boolean;
  ```
- La silueta son los elementos que quedan entre el `<rect … fill="url(#…-glow)">` y la placa (`M0 300 H280 V400 H0 Z`).
- Archivos de salida: `c99_leon.svg` → `art/leon.ts`, con `export const LEON: Card99Art`. El código sale del nombre del archivo: `C99_` + el nombre en mayúsculas.

- [ ] **Paso 1: Escribir la prueba que falla** (`tests/cards99Art.test.ts`, con `node --test`)

```ts
test('hay arte para las 20 cartas', () => {
  assert.equal(Object.keys(CARD99_ART).length, 20);
  for (const code of ['C99_GIGANTE', 'C99_PULPO', 'C99_ANGEL', 'C99_LEON', 'C99_TORTUGA', 'C99_LOBO'])
    assert.ok(hasArt(code), code);
  assert.equal(hasArt('C99_NUEVA'), false);
});
test('cada carta trae paleta válida y al menos 3 capas', () => {
  for (const art of Object.values(CARD99_ART)) {
    for (const c of [art.top, art.bottom, art.glow]) assert.match(c, /^#[0-9A-F]{6}$/i);
    assert.ok(art.layers.length >= 3, art.code);
    assert.ok(art.octaves >= 1 && art.freq[0] > 0);
    for (const l of art.layers) {
      assert.doesNotMatch(l.d + (l.fill ?? '') + (l.stroke ?? ''), /url\(|NaN|undefined/);
      assert.ok(l.fill !== null || (l.stroke !== null && l.strokeWidth > 0), `${art.code}: capa invisible`);
    }
  }
});
test('León: paleta y primera capa tal como en el SVG aprobado', () => {
  const a = CARD99_ART.C99_LEON!;
  assert.deepEqual([a.title, a.position], ['El León', 'DEF']);
  assert.deepEqual([a.top, a.bottom, a.glow], ['#3A2204', '#C7861C', '#FFD36B']);
  assert.deepEqual(a.tint, [1, 0.85, 0.4]);
  assert.deepEqual(a.freq, [0.03, 0.03]);
  assert.equal(a.octaves, 4);
  assert.equal(a.layers[0]?.fill, '#1E1102');
});
test('un camino con trazo y sin fill se rellena de negro, como en SVG', () => {
  // León: <path d=… stroke="#1E1102" stroke-width="2"/> sin fill
  assert.ok(CARD99_ART.C99_LEON!.layers.some((l) => l.fill === '#000000' && l.stroke === '#1E1102'));
});
test('los grupos heredan relleno, opacidad y transformación', () => {
  const angel = CARD99_ART.C99_ANGEL!; // ala derecha = <g transform="translate(280 0) scale(-1 1)">
  assert.ok(angel.layers.some((l) => l.matrix?.join() === '-1,0,0,1,280,0'));
  const rino = CARD99_ART.C99_RINOCERONTE!; // <g fill="#F0D9B5" opacity=".2">
  assert.ok(rino.layers.some((l) => l.fill === '#F0D9B5' && Math.abs(l.opacity - 0.2) < 1e-6));
  assert.deepEqual(CARD99_ART.C99_METRONOMO!.freq, [0.012, 0.18]);
});
```

- [ ] **Paso 2: Correr y ver que falla**

Run: `cd mobile && node --experimental-strip-types --test tests/cards99Art.test.ts`
Expected: FAIL, porque no se encuentra el módulo `../src/ui/cards99/art/index.ts`.

- [ ] **Paso 3: Escribir `artTypes.ts` y `scripts/cards99Art.mjs`, y correr el script**

El script lee los SVG con expresiones regulares (los generó `build.py`, así que tienen forma fija) y no usa paquetes.
- Las mismas reglas que el navegador: relleno negro por omisión; `stroke` sin `stroke-width` vale 1; los grupos heredan `fill`, `stroke`, `stroke-width`, `stroke-linecap` y `opacity`, y las opacidades se multiplican.
- `transform` admite `translate`, `scale` y `rotate(a cx cy)`, y se compone en una `Matrix`.
- `circle`, `ellipse` y `rect` con `rx`/`ry` pasan a camino con arcos `A`.
- Escribe un archivo por carta (una capa por línea, para seguir bajo 150 líneas) y el `index.ts`.
- Cada archivo generado empieza con `// Generado por scripts/cards99Art.mjs desde docs/design/cartas99. No editar.`

Run: `cd mobile && node scripts/cards99Art.mjs`
Expected: 21 archivos en `src/ui/cards99/art/`.

- [ ] **Paso 4: Correr las pruebas y tsc**

Run: `cd mobile && node --experimental-strip-types --test tests/cards99Art.test.ts && npx tsc --noEmit`
Expected: PASS (5 pruebas) y tsc sin errores.

- [ ] **Paso 5: Commit**

```bash
git add mobile/scripts/cards99Art.mjs mobile/src/ui/cards99 mobile/tests/cards99Art.test.ts mobile/package.json
git commit -m "Generate the 99 card art from the approved designs"
```

---

### Task 2: Lienzo quieto de la carta (Skia)

**Files:**
- Create: `mobile/src/ui/cards99/textureShader.ts` (SkSL y sus uniformes)
- Create: `mobile/src/ui/cards99/artPaths.ts` (convierte las capas a `SkPath`, una vez por código)
- Create: `mobile/src/ui/cards99/Card99Canvas.tsx`
- Test: `mobile/__tests__/Card99Canvas.test.tsx`

**Interfaces:**
- Consumes: `Card99Art` y `ArtLayer` (Tarea 1), `cardPath(width, height)` y `hexToVec4` (`src/ui/legend/`).
- Produces:
  ```ts
  export const TEXTURE_SKSL: string;
  export const textureUniforms: (art: Card99Art, width: number, height: number) =>
    { resolution: number[]; tint: Vec4; freq: number[]; octaves: number; seed: number };
  export const artPaths: (art: Card99Art) => { path: SkPath; layer: ArtLayer }[]; // con caché por art.code
  export function Card99Canvas(props: { art: Card99Art; width: number; height: number }): JSX.Element;
  ```
- El sombreador hace ruido fractal (fBm de valor, `octaves` vueltas, hasta 6) en coordenadas del viewBox 280 × 400, así la textura no cambia con el tamaño.
  - Devuelve `tint` con alfa `clamp(1.6·n − 0.55, 0, 1)`, igual que el `feColorMatrix`.
  - Se pinta con opacidad 0,55.
  - `seed` desplaza el ruido.
- El dibujo va dentro de `Group clip={cardPath}` y escalado `width/280`:
  1. el degradado `top → bottom`;
  2. la textura;
  3. el brillo radial (centro 0,5 · 0,45, radio 0,55 · 400; `glow` con opacidad 0,32 → 0);
  4. las capas;
  5. la placa.
- Fuera del recorte va el marco y, al final, la insignia sin el texto.
- Las capas con `fill` y `stroke` se pintan dos veces, primero el relleno y después el trazo. `matrix` va como `transform` del `Group` de esa capa.
- Si `Skia.RuntimeEffect.Make` devuelve `null`, no se pinta la textura y se pinta el resto (testID `card99-canvas-notexture`).

- [ ] **Paso 1: Escribir la prueba que falla**

```tsx
test('el sombreador de textura compila', () => {
  expect(Skia.RuntimeEffect.Make(TEXTURE_SKSL)).not.toBeNull();
});
test('las 20 cartas se dibujan sin reloj', async () => {
  for (const art of Object.values(CARD99_ART)) {
    await render(<Card99Canvas art={art} width={150} height={214} />);
  }
  expect(mockClock).not.toHaveBeenCalled(); // spy de useClock, como en LegendStill.test.tsx
});
test('los caminos se interpretan una sola vez por carta', () => {
  const spy = jest.spyOn(Skia.Path, 'MakeFromSVGString');
  const leon = CARD99_ART.C99_LEON!;
  artPaths(leon); artPaths(leon);
  expect(spy).toHaveBeenCalledTimes(leon.layers.length);
});
test('textureUniforms lleva tint, frecuencia y octavas del arte', () => {
  const u = textureUniforms(CARD99_ART.C99_METRONOMO!, 280, 400);
  expect(u.freq).toEqual([0.012, 0.18]);
  expect(u.octaves).toBe(3);
  expect(u.resolution).toEqual([280, 400]);
});
```

- [ ] **Paso 2: Correr y ver que falla**

Run: `cd mobile && npx jest __tests__/Card99Canvas.test.tsx`
Expected: FAIL, porque no se encuentran los módulos.

- [ ] **Paso 3: Escribir `textureShader.ts`, `artPaths.ts` y `Card99Canvas.tsx`**

- [ ] **Paso 4: Correr las pruebas y tsc**

Run: `cd mobile && npx jest __tests__/Card99Canvas.test.tsx && npx tsc --noEmit`
Expected: PASS (4).

- [ ] **Paso 5: Commit** — `Draw the 99 cards with Skia`

---

### Task 3: Carta 99 completa (lienzo y textos)

**Files:**
- Create: `mobile/src/domain/cards99Face.ts` (sigla y tamaño del título, sin React)
- Create: `mobile/src/ui/cards99/Card99Face.tsx`
- Test: `mobile/tests/cards99.test.ts` (agregar) y `mobile/__tests__/Card99Face.test.tsx`

**Interfaces:**
- Consumes: `Card99Canvas`, `CARD99_ART` y `hasArt`.
- Produces:
  ```ts
  // domain/cards99Face.ts
  export const POSITION_ABBR: Record<Position99, string>; // GK 'POR', DEF 'DEF', MID 'MED', FWD 'DEL'
  export const titleSize = (title: string): number; // 30 si ≤ 11 letras, 26 si ≤ 13, 22 si ≤ 16, si no 19 (en el viewBox)
  // ui/cards99/Card99Face.tsx
  export function Card99Face(props: {
    code: string; title: string; position: Position99; media: number | null; width?: number; // por omisión 280
  }): JSX.Element | null; // null si !hasArt(code)
  ```
- Los textos se ubican sobre el viewBox, escalados por `k = width/280`, en blanco con contorno `#05060A` (`textShadow` como `LegendCard`):
  - la media a (34, 70), tamaño 56, peso 800;
  - la sigla a (36, 92), tamaño 18, en `#F7D774`;
  - «99» centrado en (234, 50), tamaño 22, en `#F7D774`;
  - el título centrado en y 334, `titleSize`, en mayúsculas, `numberOfLines={1}` y `adjustsFontSizeToFit`;
  - «CARTA 99» centrado en y 356, tamaño 11, espaciado 2, en `#F7D774`.
- `accessibilityLabel`: `Carta 99 ${title}` y, si hay media, `, media ${media}`.

- [ ] **Paso 1: Escribir las pruebas que fallan**

```ts
// tests/cards99.test.ts
test('sigla por posición y tamaño del título según el largo', () => {
  assert.deepEqual(POSITION_ABBR, { GK: 'POR', DEF: 'DEF', MID: 'MED', FWD: 'DEL' });
  assert.equal(titleSize('El León'), 30);
  assert.equal(titleSize('El Arquitecto'), 26);
  assert.equal(titleSize('El Francotirador'), 22);
  assert.equal(titleSize('La Tortuga Guerrera'), 19);
});
```
```tsx
// __tests__/Card99Face.test.tsx
test('muestra media, sigla, 99, título y CARTA 99', async () => {
  const s = await render(<Card99Face code="C99_LEON" title="El León" position="DEF" media={91} />);
  for (const t of ['91', 'DEF', '99', 'EL LEÓN', 'CARTA 99']) expect(s.getByText(t)).toBeTruthy();
  expect(s.getByLabelText('Carta 99 El León, media 91')).toBeTruthy();
});
test('sin media no dibuja 0 ni null', async () => {
  const s = await render(<Card99Face code="C99_LEON" title="El León" position="DEF" media={null} />);
  expect(s.queryByText('0')).toBeNull();
  expect(s.queryByText('null')).toBeNull();
  expect(s.getByLabelText('Carta 99 El León')).toBeTruthy();
});
test('título largo en una sola línea a ancho chico', async () => {
  const s = await render(<Card99Face code="C99_TORTUGA" title="La Tortuga Guerrera" position="FWD" media={93} width={150} />);
  expect(s.getByText('LA TORTUGA GUERRERA').props.numberOfLines).toBe(1);
});
test('sin arte no dibuja nada', async () => {
  const s = await render(<Card99Face code="C99_NUEVA" title="Nueva" position="FWD" media={90} />);
  expect(s.toJSON()).toBeNull();
});
```

- [ ] **Paso 2: Correr y ver que fallan**

Run: `cd mobile && node --experimental-strip-types --test tests/cards99.test.ts; npx jest __tests__/Card99Face.test.tsx`
Expected: FAIL, porque no se encuentran los módulos.

- [ ] **Paso 3: Escribir `cards99Face.ts` y `Card99Face.tsx`**

- [ ] **Paso 4: Correr las pruebas y tsc**

Expected: PASS.

- [ ] **Paso 5: Commit** — `Show the full 99 card face`

---

### Task 4: Pantalla de prueba para el iPhone y revisión del dueño

**Files:**
- Create: `mobile/src/ui/screens/Cards99PreviewScreen.tsx`
- Modify: `mobile/src/controllers/useNavigator.ts` (ruta `{ name: 'cards99Preview' }`), `mobile/src/app/CoachFlow.tsx` (la registra) y `mobile/src/ui/screens/Cards99Screen.tsx` (botón)
- Test: `mobile/__tests__/Cards99Screen.test.tsx` (agregar)

**Interfaces:**
- Produces: `Cards99PreviewScreen({ onBack }: { onBack: () => void })`.
  - Muestra las 20 a 280 de ancho, en el orden de `CARD99_ART`.
  - Cada una con la media de muestra del diseño (POR 90, DEF 91, MED 92, DEL 93) y el título y la posición de su `Card99Art`.
  - No pide nada al backend.
- El botón «Ver las 20 (prueba)» aparece en `Cards99Screen` solo si `__DEV__`. Recibe la prop `onPreview?: () => void`.

- [ ] **Paso 1: Prueba que falla:** con `onPreview`, `Cards99Screen` muestra «Ver las 20 (prueba)» y al tocarlo llama a `onPreview`. `Cards99PreviewScreen` muestra 20 etiquetas «Carta 99 …».
- [ ] **Paso 2: Correr** `npx jest __tests__/Cards99Screen.test.tsx`. Expected: FAIL.
- [ ] **Paso 3: Implementar.** **Paso 4:** `npx tsc --noEmit && npm test`. Expected: PASS.
- [ ] **Paso 5: Commit** — `Add a test screen to review the 99 cards on the phone`
- [ ] **Paso 6: Revisión en el iPhone (dueño).**
  - Arrancar el backend (pestaña c38) y Expo con `$env:EXPO_PUBLIC_API_URL = 'http://192.168.1.100:8000'; npx expo start --lan --clear`.
  - El dueño abre Cartas 99 y toca «Ver las 20 (prueba)».
  - Se anotan los cambios. Si hay que cambiar un dibujo, se cambia en el lienzo, se vuelve a exportar el SVG y se corre el script. No se tocan los archivos generados.
  - No se sigue a la Tarea 5 sin su «está bien».

---

### Task 5: Las cartas en la pantalla «Cartas 99» y en la vitrina

**Files:**
- Modify: `mobile/src/ui/screens/Cards99Screen.tsx` (pasar a cuadrícula; partir en `src/ui/cards99/Card99Tile.tsx` para seguir bajo 150 líneas)
- Modify: `mobile/src/domain/eventModels.ts` (`Showcase.kind` suma `'C99'`) y `mobile/src/domain/showcaseModels.ts`
- Modify: `mobile/src/ui/components/ShowcaseFront.tsx`, `mobile/src/app/CoachFlow.tsx` (`ShowcaseRoute` carga `useCards99`) y `mobile/src/ui/screens/ShowcaseScreen.tsx` (prop `cards99`)
- Test: `mobile/tests/cards99.test.ts`, `mobile/__tests__/Cards99Screen.test.tsx` y `mobile/__tests__/LegendStill.test.tsx` (o uno nuevo, `Card99Showcase.test.tsx`)

**Interfaces:**
- Consumes: `Card99Face` (Tarea 3) y `Card99` (`cards99Models`).
- Produces:
  - `showcaseOptions(p, legends, prodigies, karma, cards99: Card99[] = [])`. Suma al final una opción `{ kind: 'C99', ref: code, title, showcase: { kind: 'C99', ref: code, event: null } }` por cada carta con `earned_at`.
  - `Card99Tile({ card, media, own, open, onPress })`.
- La cuadrícula va en 2 columnas por grupo, con la carta a 150 de ancho. Debajo de cada carta: «n de 10», «Ganada el …» y «No es de tu/su posición».
  - Opacidad: 1 si está ganada, 0,55 si es de su posición y no está ganada, 0,3 si es de otra posición.
  - Al tocar una carta, sus objetivos (`Card99Goals`) se abren debajo de la cuadrícula del grupo.
  - Sin arte (`hasArt` falso): un mosaico del mismo tamaño con el título en texto.
- En la vitrina, `ShowcaseFront` dibuja `<Card99Face>` dentro de `Fit w={280} h={400}` cuando `kind === 'C99' && hasArt(ref)`. Usa la media de `face.media`, y el título y la posición de `CARD99_ART[ref]`.
  - Si no se cumple esa condición, cae a la carta normal.

- [ ] **Paso 1: Pruebas que fallan**

```ts
// tests/cards99.test.ts
test('la vitrina ofrece solo las Cartas 99 ganadas', () => {
  const won = { ...card('C99_LEON', 'DEF'), title: 'El León', earned_at: '2026-12-06T10:00:00Z' };
  const opts = showcaseOptions(player, [], [], 'HEROE', [won, card('C99_CANON', 'DEF')]);
  const c99 = opts.filter((o) => o.kind === 'C99');
  assert.deepEqual(c99.map((o) => [o.ref, o.title]), [['C99_LEON', 'El León']]);
  assert.deepEqual(c99[0]?.showcase, { kind: 'C99', ref: 'C99_LEON', event: null });
});
```
```tsx
// __tests__/Cards99Screen.test.tsx
test('cada carta muestra su dibujo y su estado', …); // getByLabelText('Carta 99 El León, media 91'), «3 de 10», «No es de tu posición»
test('una carta sin arte se ve como texto', …);     // code 'C99_NUEVA' → getByText('Nueva'), sin romper
// __tests__/Card99Showcase.test.tsx
test('la vitrina C99 dibuja la carta con la media de la ficha', …); // ShowcaseFront showcase {kind:'C99', ref:'C99_LEON'} → 'Carta 99 El León, media 80'
test('una vitrina C99 desconocida cae a la carta normal', …);       // ref 'C99_NUEVA' → no aparece 'Carta 99'
```

- [ ] **Paso 2: Correr y ver que fallan.** `npm test` → FAIL en las nuevas.
- [ ] **Paso 3: Implementar.** **Paso 4:** `npx tsc --noEmit && npm test` → PASS, con las cuentas de node y jest mayores que 119 y 282.
- [ ] **Paso 5: Commit** — `Show the 99 cards in their screen and in the showcase`

---

### Task 6: Cierre (quitar la pantalla de prueba y documentar)

**Files:**
- Delete: `mobile/src/ui/screens/Cards99PreviewScreen.tsx`, la ruta `cards99Preview` y el botón. Igual que en el Sprint 45, la pantalla de prueba no queda.
- Create: `docs/sprint-48.md`. Mismo formato que `docs/sprint-47.md`, con las etiquetas de evidencia y los resultados de las pruebas.

- [ ] **Paso 1:** quitar la pantalla de prueba y su prueba.
- [ ] **Paso 2:** `cd mobile && npx tsc --noEmit && npm test` → PASS. Anotar las cuentas.
- [ ] **Paso 3:** revisión final en el iPhone de la pantalla «Cartas 99» y de la vitrina, con una carta ganada simulada en `rival_phone.db` [SIMULACIÓN]. Antes, respaldo de la base; al terminar, la simulación se deshace.
- [ ] **Paso 4:** escribir `docs/sprint-48.md`.
- [ ] **Paso 5: Commit** — `Remove the 99 test screen and document Sprint 48`
