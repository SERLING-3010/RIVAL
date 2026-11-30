# Probar RIVAL en iPhone con TestFlight (EAS)

TestFlight es la forma oficial de Apple para repartir una versión de prueba: los probadores instalan la app de TestFlight y desde ahí instalan RIVAL, sin Expo Go. Con esto llegan los avisos push de verdad.

## Lo que ya quedó listo en el código (29/11/2026)

- **`mobile/app.json`:**
  - El identificador de la app es `co.rival.app` [SUPUESTO]. Se puede cambiar antes de la primera subida; después queda fijo para siempre en App Store Connect.
  - Solo iPhone (`supportsTablet: false`), así Apple no pide capturas de iPad.
  - `ITSAppUsesNonExemptEncryption: false`, porque la app solo usa el HTTPS normal. Con esto Apple no pregunta por cifrado en cada versión.
  - Se agregó el complemento de avisos (`expo-notifications`).
- **`mobile/eas.json`:**
  - `preview`: instalación directa en iPhones registrados, sin TestFlight.
  - `production`: la versión para TestFlight y la App Store. Sube el número de versión solo (`autoIncrement`).
  - Las dos apuntan a `https://api.TU-DOMINIO.com`, que **hay que cambiar** por el dominio real antes de compilar.

## Mientras no haya cuenta de Apple Developer (decisión del dueño, 29/11/2026)

- **iPhone:** se sigue probando con Expo Go, como hasta ahora. Es gratis, pero en Expo Go no llegan los avisos push remotos, y el iPhone tiene que alcanzar el backend.
  - En la misma red wifi basta con la IP del computador.
  - Fuera de casa hace falta el servidor o un túnel.
- **Android, gratis:** `eas build --platform android --profile preview` genera un APK que se instala directo, sin cuenta de Google Play. Solo pide una cuenta gratis de Expo. Con el APK sí llegan los avisos push. Sirve para que probadores con Android usen la app sin Expo Go. También necesita el backend con HTTPS: Android bloquea `http://` en las versiones instaladas.
- **Sin Mac no hay alternativa gratis para iPhone:** instalar con una cuenta gratis de Apple exige Xcode, que solo corre en Mac.

## Lo que tiene que hacer el dueño (no lo puede hacer Claude)

1. **Cuenta de Apple Developer:** cuesta USD 99 al año, en developer.apple.com/programs. La aprobación puede tardar de horas a un par de días.
2. **Backend en un servidor con HTTPS** (`docs/despliegue.md`). El iPhone no se conecta a `http://` ni a tu computador: la versión de TestFlight necesita el servidor real con dominio y certificado.
3. **Cambiar `https://api.TU-DOMINIO.com`** en `mobile/eas.json` por la dirección real. Claude puede hacerlo cuando tengas el dominio.
4. **Iniciar sesión en Expo y en Apple desde tu computador.** Las contraseñas y los códigos los escribes tú.

## Pasos (en PowerShell, desde `C:\RIVAL\mobile`)

```
npm install -g eas-cli
eas login
eas build --platform ios --profile production
```

- La primera vez, EAS pide iniciar sesión con tu Apple ID y ofrece crear solo los certificados y la llave de avisos (APNs). Responde que sí.
- La compilación corre en los servidores de Expo y tarda unos 15 a 30 minutos. El plan gratis de Expo tiene un número limitado de compilaciones al mes.

Cuando termine:

```
eas submit --platform ios --latest
```

- La primera vez crea la app en App Store Connect y la sube.
- Apple la revisa automáticamente entre 10 y 30 minutos. Después aparece en App Store Connect → TestFlight.
- Ahí agregas a los probadores por correo (hasta 100 internos sin revisión de Apple). Para probadores externos, Apple hace una revisión corta la primera vez.

## Antes de invitar probadores (revisar)

- [ ] El dominio real está en `eas.json` y `https://api.tu-dominio.com/api/v1/health` responde 200.
- [ ] Los textos legales están en el servidor (`RIVAL_LEGAL_*`, `docs/despliegue.md`) y pasaron la revisión legal.
- [ ] El ícono: hoy es una «R» blanca sobre azul, de relleno. Conviene uno con la identidad de RIVAL (verde y negro del lienzo) antes de la App Store. Para TestFlight sirve el actual. Expo le quita la transparencia al generar los íconos de iOS [INFERENCIA, verificar en la primera compilación].
- [ ] Una cuenta de prueba para la revisión de Apple, si la piden: un usuario de muestra en el servidor, nunca tu cuenta personal.
