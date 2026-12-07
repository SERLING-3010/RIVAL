# Subir RIVAL a Google Play (Sprint 38)

## Lo que ya quedó listo en el código (30/11/2026)

- **Identificador de la app:** `co.rival.app` (`mobile/app.json`). Es el mismo que el de iPhone y queda fijo para siempre en Play desde la primera subida.
- **Compilación (`mobile/eas.json`):**
  - `production` genera el paquete AAB que pide Play y sube la versión sola.
  - `preview` genera un APK para instalar directo.
- **Envío (`eas submit`):** sube al canal de **prueba interna** como borrador. La llave de Google va en `mobile/google-service-account.json`, que está en `.gitignore` y nunca se sube al repositorio.
- **Páginas públicas que pide Play** (`routes_public.py`). Salen del servidor, sin sesión:
  - `https://api.TU-DOMINIO.com/privacidad`: política de tratamiento de datos.
  - `https://api.TU-DOMINIO.com/terminos`: términos y condiciones.
  - `https://api.TU-DOMINIO.com/eliminar-cuenta`: cómo eliminar la cuenta desde la app o por correo, y qué se borra y qué se conserva.

  Los textos son los mismos de la app. `mobile/scripts/legalJson.ts` los copia a `backend/app/config/legal.json`, y una prueba falla si quedan distintos. Los datos del responsable salen de `RIVAL_LEGAL_*`.

## Lo que tiene que hacer el dueño

1. **Cuenta de desarrollador de Google Play:** USD 25, un solo pago, en play.google.com/console. Google verifica la identidad con un documento y puede tardar unos días.
2. **Backend en un servidor con dominio y HTTPS** (`docs/despliegue.md`), con `RIVAL_LEGAL_*` completos. Sin eso, las páginas dicen «por definir» y Play puede rechazar la ficha.
3. **Cambiar `https://api.TU-DOMINIO.com`** en `mobile/eas.json` por la dirección real. Claude lo hace cuando haya dominio.
4. **Prueba cerrada antes de publicar** [POR VERIFICAR en la consola, la regla cambia]. Las cuentas personales nuevas deben tener una prueba cerrada con al menos 12 probadores durante 14 días seguidos antes de pedir acceso a producción. Las cuentas de empresa (con NIT) no tienen ese requisito.

## Pasos (en PowerShell, desde `C:\RIVAL\mobile`)

```
npm install -g eas-cli
eas login
eas build --platform android --profile production
```

- EAS crea y guarda la llave de firma de Android. No la borres: sin ella no se pueden publicar actualizaciones.
- **La primera subida se hace a mano:** Google no deja que una herramienta cree la app. En Play Console → Crear app → Prueba interna → Crear versión, se sube el archivo `.aab` que deja EAS.
- **Desde la segunda versión**, con la llave de la cuenta de servicio en `mobile/google-service-account.json` (Play Console → Configuración → Acceso a la API), se sube así:

```
eas submit --platform android --latest
```

## Lo que pide la ficha de Play (respuestas sugeridas, revisar con el abogado)

- **Público objetivo:** solo mayores de 18 (regla innegociable de RIVAL).
- **Clasificación de contenido:** cuestionario IARC. Declarar que hay chat entre usuarios (el del partido) y que no hay compras, apuestas ni dinero.
- **Seguridad de los datos:**
  - **Datos que se recogen:**
    - correo, nombre y fecha de nacimiento (cuenta);
    - ciudad y barrio, escritos por el usuario y no tomados del GPS;
    - mensajes del chat del partido;
    - actividad en la app (partidos, goles, valoraciones);
    - identificador del teléfono para los avisos.
  - **Ubicación precisa:** se usa una sola vez al tocar «Llegué» y **no se guarda**. En Play se declara como «procesada de forma efímera».
  - No se comparten datos con terceros para publicidad. Todo viaja cifrado (HTTPS). El usuario puede pedir que se borren sus datos (página `/eliminar-cuenta`).
- **Acceso a la app:** Google necesita una cuenta de prueba para revisarla. Debe ser un usuario de muestra en el servidor, nunca una cuenta personal.
- **Material gráfico:**
  - ícono de 512×512;
  - imagen destacada de 1024×500;
  - al menos 2 capturas de teléfono.

  Ya están hechos, con la opción B «Noche neón» del lienzo, elegida por el dueño el 30/11/2026:
  - el ícono de 512×512 en `docs/store/play-icon-512.png`;
  - la imagen destacada en `docs/store/play-feature-1024x500.png`, solo con el símbolo y sin texto;
  - los íconos de la app en `mobile/assets/`.

  Se regeneran con `python scripts/make_icons.py`, desde `mobile/`. Faltan las capturas, que se toman de la app con datos de muestra.
