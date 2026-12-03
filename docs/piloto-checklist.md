# Checklist para el piloto

Lo que falta para pasar de «probar en mi iPhone» a un piloto con equipos reales. Cada punto dice quién lo hace: el dueño (D), Claude (C) o ambos (D+C).

## Legal y datos personales (Ley 1581 de 2012)

- [ ] (D) Revisión de `docs/legal/terminos.md` y `docs/legal/politica-privacidad.md` por alguien con formación jurídica: un consultorio jurídico universitario, la Cámara de Comercio o un abogado por horas.
- [ ] (D) Configurar en el `.env` del servidor los datos del responsable (`RIVAL_LEGAL_*`): nombre o razón social, dirección, correo y teléfono de contacto, quién atiende las solicitudes, proveedor del servidor y fecha de inicio. No van en el código porque el repositorio es público. Mejor un correo de privacidad del dominio que el personal.
- [ ] (D) Inscribir la base de datos en el RNBD de la SIC, si aplica según el tamaño de la empresa [POR VERIFICAR con el abogado].
- [x] (C) Aceptación versionada de términos y privacidad, con la mayoría de edad declarada (Sprint 27).
- [x] (C) Descargar mis datos y eliminar la cuenta anonimizándola (Sprint 27).
- [x] (C) Avisos push sin datos personales (Sprint 24).

## Servidor y base de datos

- [ ] (D) Elegir dónde se aloja: un servidor en la nube con PostgreSQL administrado y copias de seguridad automáticas.
- [ ] (C) Preparar el despliegue: Dockerfile del backend, variables de entorno (`RIVAL_DATABASE_URL`, el catálogo y los tiempos de sesión), `alembic upgrade head` al desplegar y HTTPS obligatorio.
- [ ] (C) Tareas programadas: `python -m app.tools.push_worker` (cada minuto) y `python -m app.tools.purge_sessions` (cada día).
- [ ] (D+C) Probar la restauración de una copia de seguridad antes de abrir el piloto.
- [ ] (C) Monitoreo mínimo: `python -m app.tools.health_check` y alertas de errores 5xx.

## App

- [ ] (D+C) TestFlight con EAS: configuración lista (`mobile/eas.json`); pasos en `docs/testflight.md`.
- [ ] (D) Cuenta de Apple Developer (USD 99/año) y de Google Play (USD 25, un pago) para distribuir la app. Pasos: `docs/testflight.md` y `docs/play-store.md`.
- [ ] (C) Apuntar `EXPO_PUBLIC_API_URL` al servidor del piloto, que debe usar HTTPS.
- [ ] (D) Medir en un teléfono real el rendimiento de la plantilla con muchas cartas animadas.

## Operación

- [ ] (D) Nombrar a los moderadores del piloto (`python -m app.tools.grant_moderator`).
- [ ] (D) Cargar los barrios reales de la ciudad del piloto (`python -m app.tools.import_neighborhoods`).
- [ ] (D) Definir un canal de soporte para que la gente pida ayuda o cierre una cancha.
