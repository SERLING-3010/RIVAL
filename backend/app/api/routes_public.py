"""Páginas web públicas (Sprint 38): política de privacidad, términos y cómo eliminar la cuenta.

Google Play pide estas direcciones en la ficha de la app. No piden sesión y no muestran datos de nadie.
"""

from fastapi import APIRouter, Request
from fastapi.responses import HTMLResponse

from app.services import legal_pages

router = APIRouter()


@router.get("/privacidad", response_class=HTMLResponse)
def privacy_page(request: Request) -> HTMLResponse:
    return HTMLResponse(legal_pages.privacy(request.app.state.settings.legal_contact))


@router.get("/terminos", response_class=HTMLResponse)
def terms_page(request: Request) -> HTMLResponse:
    return HTMLResponse(legal_pages.terms(request.app.state.settings.legal_contact))


@router.get("/eliminar-cuenta", response_class=HTMLResponse)
def delete_account_page(request: Request) -> HTMLResponse:
    return HTMLResponse(legal_pages.delete_account(request.app.state.settings.legal_contact))
