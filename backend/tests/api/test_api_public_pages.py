"""Páginas web públicas que pide Google Play (Sprint 38)."""

from app.services import legal_pages


def test_public_legal_pages_need_no_session(client):
    for path, title in (("/privacidad", "Política de tratamiento de datos"), ("/terminos", "Términos y condiciones"),
                        ("/eliminar-cuenta", "Eliminar tu cuenta de RIVAL")):
        response = client.get(path)
        assert response.status_code == 200, path
        assert response.headers["content-type"].startswith("text/html")
        assert title in response.text
        assert "{email}" not in response.text and "{name}" not in response.text  # sin marcadores sueltos
    assert "Mis datos y privacidad" in client.get("/eliminar-cuenta").text


def test_contact_is_filled_and_escaped():
    html = legal_pages.privacy({"name": "RIVAL <S.A.S.>", "email": "privacidad@rival.example"})
    assert "RIVAL &lt;S.A.S.&gt;" in html and "<S.A.S.>" not in html
    assert "privacidad@rival.example" in html
    assert "Teléfono: por definir" in html  # lo que falta en la configuración
