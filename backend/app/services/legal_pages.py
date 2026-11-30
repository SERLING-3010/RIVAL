"""Páginas web públicas de los textos legales (Sprint 38, requisito de Google Play).

Play pide la política de privacidad y la forma de eliminar la cuenta en una dirección web pública. Los
textos son los mismos de la app (`config/legal.json`, generado desde mobile por `scripts/legalJson.ts`);
los {marcadores} se llenan con los datos del responsable de la configuración del servidor (RIVAL_LEGAL_*).
"""

import json
import re
from functools import lru_cache
from html import escape
from pathlib import Path

LEGAL_JSON = Path(__file__).resolve().parents[1] / "config" / "legal.json"

DELETE_STEPS = [
    {"title": "Desde la app",
     "body": "Entra a RIVAL → Mi cuenta → Mis datos y privacidad → Eliminar mi cuenta, y confirma con tu "
             "contraseña. Antes tienes que salir de tus equipos y dejar las ligas que administras, para que "
             "nadie quede sin responsable."},
    {"title": "Si ya no tienes acceso a la app",
     "body": "Escribe a {email} desde el correo de tu cuenta con el asunto «Eliminar mi cuenta de RIVAL». "
             "Respondemos en los plazos de la Ley 1581 de 2012 (máximo 15 días hábiles)."},
    {"title": "Qué se borra",
     "body": "Tu correo, nombre, fecha de nacimiento, barrio, posición, sesiones, teléfonos registrados para "
             "avisos, tu perfil de agente libre y el texto de tus mensajes. Tu cuenta queda como «Jugador "
             "eliminado»."},
    {"title": "Qué se conserva, sin tus datos",
     "body": "Los partidos, resultados y el registro de auditoría de los equipos, porque son de los equipos "
             "rivales y de las ligas. Ya no se pueden asociar a ti."},
]

_STYLE = ("body{font-family:system-ui,sans-serif;max-width:720px;margin:0 auto;padding:24px;color:#0B1A12;"
          "line-height:1.55}h1{font-size:26px}h2{font-size:18px;margin-top:24px}small{color:#55665C}")


@lru_cache(maxsize=1)
def _texts() -> dict[str, object]:
    return json.loads(LEGAL_JSON.read_text(encoding="utf-8"))


def _fill(body: str, contact: dict[str, str]) -> str:
    return re.sub(r"\{(\w+)\}", lambda m: (contact.get(m.group(1)) or "").strip() or "por definir", body)


def page(title: str, sections: list[dict[str, str]], contact: dict[str, str]) -> str:
    parts = [f"<h2>{escape(s['title'])}</h2><p>{escape(_fill(s['body'], contact))}</p>" for s in sections]
    return (f'<!doctype html><html lang="es"><head><meta charset="utf-8">'
            f'<meta name="viewport" content="width=device-width,initial-scale=1"><title>{escape(title)} · RIVAL'
            f"</title><style>{_STYLE}</style></head><body><h1>{escape(title)}</h1>"
            f"<small>Versión {escape(str(_texts()['version']))}</small>{''.join(parts)}</body></html>")


def privacy(contact: dict[str, str]) -> str:
    return page("Política de tratamiento de datos", _sections("privacy"), contact)


def terms(contact: dict[str, str]) -> str:
    return page("Términos y condiciones", _sections("terms"), contact)


def delete_account(contact: dict[str, str]) -> str:
    return page("Eliminar tu cuenta de RIVAL", DELETE_STEPS, contact)


def _sections(key: str) -> list[dict[str, str]]:
    value = _texts()[key]
    assert isinstance(value, list)
    return value
