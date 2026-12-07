"""Genera los íconos de RIVAL, opción B «Noche neón» del lienzo (decisión del dueño, 30/11/2026).

Dos mitades enfrentadas en verde neón (#2BD46B y #7BE8A4) con resplandor, sobre un fondo radial oscuro.
Dibuja en Python puro (sin dependencias) y escribe PNG con zlib. Ejecutar desde mobile/:
    python scripts/make_icons.py
"""

import math
import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GREEN, MINT = (0x2B, 0xD4, 0x6B), (0x7B, 0xE8, 0xA4)
INNER, OUTER = (0x0E, 0x2A, 0x1C), (0x03, 0x06, 0x05)
# Las dos mitades en un lienzo de 100: (puntos del trazo, color). Trazo de 7 con puntas redondas.
# Las puntas quedan a 12 de distancia (5 libres entre trazos), como en el logo, para que no se lea una «X».
CHEVRONS = [([(25, 28), (44, 50), (25, 72)], GREEN), ([(75, 28), (56, 50), (75, 72)], MINT)]
HALF_STROKE, GLOW_SIGMA = 3.5, 2.4


def _seg_dist(px: float, py: float, a: tuple[float, float], b: tuple[float, float]) -> float:
    ax, ay = a
    dx, dy = b[0] - ax, b[1] - ay
    t = max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return math.hypot(px - ax - t * dx, py - ay - t * dy)


def _background(x: float, y: float) -> tuple[float, float, float]:
    t = min(math.hypot(x - 50, y - 30) / 60, 1.0)  # radial: del centro arriba (50, 30) al 75 % de r = 80
    return tuple(INNER[i] + (OUTER[i] - INNER[i]) * t for i in range(3))  # type: ignore[return-value]


def _symbol(x: float, y: float, px: float) -> tuple[tuple[int, int, int], float, float]:
    """Color, cobertura del trazo (0–1) y resplandor (0–1) en el punto (x, y) del lienzo de 100."""
    best, color, glow = 1e9, GREEN, 0.0
    for points, c in CHEVRONS:
        d = min(_seg_dist(x, y, points[i], points[i + 1]) for i in range(len(points) - 1))
        glow = max(glow, 0.65 * math.exp(-((max(d - HALF_STROKE, 0.0)) ** 2) / (2 * GLOW_SIGMA**2)))
        if d < best:
            best, color = d, c
    cover = max(0.0, min(1.0, (HALF_STROKE - best) / px + 0.5))
    return color, cover, glow


def render(size: int, scale: float = 1.0, background: bool = True, symbol: bool = True,
           mono: bool = False, width: int | None = None) -> list[bytearray]:
    """Filas RGBA de `size` de alto (y `width` de ancho, si es más ancha: imagen destacada de Play).
    `scale` achica el símbolo alrededor del centro (zona segura del ícono de Android)."""
    width = width or size
    rows = []
    px = 100 / size / scale  # un píxel en unidades del símbolo
    for j in range(size):
        row = bytearray()
        for i in range(width):
            x, y = (i + 0.5 - (width - size) / 2) * 100 / size, (j + 0.5) * 100 / size
            r, g, b, a = (*_background(x, y), 255.0) if background else (0.0, 0.0, 0.0, 0.0)
            if symbol:
                color, cover, glow = _symbol(50 + (x - 50) / scale, 50 + (y - 50) / scale, px)
                if mono:
                    color, glow = (255, 255, 255), 0.0
                for amount in (glow * (1 - cover), cover):
                    if amount <= 0:
                        continue
                    out_a = amount + a / 255 * (1 - amount)
                    if out_a > 0:
                        r, g, b = ((color[k] * amount + c * a / 255 * (1 - amount)) / out_a
                                   for k, c in enumerate((r, g, b)))
                    a = out_a * 255
            row += bytes((round(r), round(g), round(b), round(a)))
        rows.append(row)
    return rows


def write_png(path: Path, rows: list[bytearray], alpha: bool) -> None:
    size, width = len(rows), len(rows[0]) // 4
    raw = b"".join(b"\x00" + (bytes(r) if alpha else bytes(v for k, v in enumerate(r) if k % 4 != 3))
                   for r in rows)

    def chunk(kind: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data))

    header = struct.pack(">IIBBBBB", width, size, 8, 6 if alpha else 2, 0, 0, 0)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header) + chunk(b"IDAT", zlib.compress(raw, 9))
                     + chunk(b"IEND", b""))
    print(f"{path.relative_to(ROOT.parent)} ({width}×{size})")


def main() -> None:
    assets, store = ROOT / "assets", ROOT.parent / "docs" / "store"
    write_png(assets / "icon.png", render(1024), alpha=False)  # iPhone y Expo: sin transparencia
    write_png(assets / "android-icon-background.png", render(512, symbol=False), alpha=False)
    write_png(assets / "android-icon-foreground.png", render(512, scale=0.8, background=False), alpha=True)
    mono = render(512, scale=0.8, background=False, mono=True)
    write_png(assets / "android-icon-monochrome.png", mono, alpha=True)
    write_png(assets / "splash-icon.png", render(512, background=False), alpha=True)
    write_png(assets / "favicon.png", render(48), alpha=False)
    write_png(store / "play-icon-512.png", render(512), alpha=False)
    write_png(store / "play-feature-1024x500.png", render(500, scale=0.8, width=1024), alpha=False)


if __name__ == "__main__":
    main()
