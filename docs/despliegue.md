# Desplegar RIVAL (Sprint 28)

Guía para poner el backend en un servidor con Docker. Sirve para cualquier proveedor (un VPS en DigitalOcean, Hetzner, AWS Lightsail, etc.). Cuando elijas uno, solo cambian el paso 1 y el dominio.

## Elegir proveedor y dominio (Sprint 41, 30/11/2026)

Para el piloto basta un servidor Linux de **2 GB de RAM**. PostgreSQL, la API y los avisos corren juntos en él. Los precios cambiaron mucho en 2026, así que están [POR VERIFICAR] en la página de cada proveedor al contratar.

| Proveedor | Plan para el piloto | Precio aprox. | A favor | En contra |
| --- | --- | --- | --- | --- |
| **DigitalOcean** (recomendado) | Basic, 1 vCPU, 2 GB, 50 GB, en Nueva York | ~USD 12/mes; copias de seguridad semanales +20 % | Panel simple, buena documentación en español, cobro por uso con tope mensual | No tiene centro de datos en Suramérica; desde Colombia, Nueva York queda cerca |
| AWS Lightsail | 2 GB, en Virginia (us-east-1) o São Paulo | ~USD 10–12/mes | Precio fijo, crecer luego dentro de AWS | Consola más enredada; el plan de USD 10 es solo IPv6 |
| Hetzner | CPX en Ashburn (EE. UU.) | Subió en 2026 (≥ USD 20/mes en EE. UU.) | Muy barato en Europa | En EE. UU. ya no es barato, y Europa queda lejos de Colombia |

**Recomendación:** DigitalOcean Basic de 2 GB en Nueva York, con Ubuntu 24.04 y las copias de seguridad semanales activadas. Son unos USD 15 al mes en total.

**Dominio:** cómpralo en un registrador conocido (Cloudflare, Namecheap, Porkbun, o uno .co en Colombia). Un `.com` cuesta unos USD 10–15 al año; un `.co`, más [POR VERIFICAR]. Para la API usa un subdominio, por ejemplo `api.rival-app.com`, con un **registro A** que apunte a la IP del servidor. El mismo dominio sirve para las páginas públicas que pide Google Play: `/privacidad`, `/terminos` y `/eliminar-cuenta`.

**Correos del dominio:** crea, aunque sea con reenvío gratis, `privacidad@` (para `RIVAL_LEGAL_EMAIL`) y un correo técnico (para `ACME_EMAIL`). Así no usas tus correos personales.

## Ruta rápida con el script (Sprint 41)

1. Crea el servidor (Ubuntu 24.04) y entra por SSH como root. Usa una llave SSH, no contraseña.
2. Prepara el servidor con `deploy/setup-server.sh`. Instala Docker desde su repositorio oficial, abre solo los puertos 22, 80 y 443, crea 2 GB de memoria de intercambio, activa las actualizaciones de seguridad, descarga el código en `/opt/rival` y programa la copia de seguridad diaria:
   ```sh
   curl -fsSL https://raw.githubusercontent.com/SERLING-3010/RIVAL/main/deploy/setup-server.sh -o setup-server.sh
   less setup-server.sh   # léelo antes de correrlo
   bash setup-server.sh
   ```
   El script se descarga de la rama `main`, así que el PR #2 tiene que estar unido antes. Si aún no lo está, copia el archivo con `scp`.
3. Llena `/opt/rival/deploy/.env`: la clave de la base, `RIVAL_DOMAIN`, `ACME_EMAIL` y `RIVAL_LEGAL_*`.
4. Arranca con el proxy HTTPS incluido. Caddy saca el certificado solo en el primer arranque:
   ```sh
   cd /opt/rival/deploy && docker compose --profile https up -d --build
   curl https://api.tu-dominio.com/api/v1/health   # {"status":"ok"}
   ```
5. Avísale a Claude el dominio. Él cambia `https://api.TU-DOMINIO.com` en `mobile/eas.json` para compilar el APK y la versión de Play.

Los pasos de abajo explican lo mismo a mano, por si prefieres no usar el script.

## Qué se levanta

Todo está en `deploy/docker-compose.yml` y usa una sola imagen del backend (`backend/Dockerfile`):

| Servicio | Qué hace |
| --- | --- |
| `db` | PostgreSQL 16, con los datos en un volumen (`pgdata`) |
| `migrate` | Sube las migraciones (`alembic upgrade head`) y termina; los demás esperan a que salga bien |
| `api` | La API en `127.0.0.1:8000`, sin crear tablas al arrancar (`RIVAL_AUTO_SCHEMA=false`) |
| `avisos` | El enviador de notificaciones push, cada minuto |
| `mantenimiento` | Borra las sesiones vencidas y otorga las cartas de evento, una vez al día |
| `caddy` | Proxy HTTPS con certificado automático (solo con `--profile https`, Sprint 41) |

La API no se publica directo a internet. La publica un proxy HTTPS (paso 4).

## Pasos

1. **Servidor:** Linux con Docker y el plugin `docker compose`. Basta con 1 vCPU y 2 GB de RAM para el piloto.
2. **Código y secretos:**
   ```sh
   git clone https://github.com/SERLING-3010/RIVAL.git && cd RIVAL/deploy
   cp .env.example .env   # y cambia POSTGRES_PASSWORD por una clave larga y única
   ```
   El `.env` nunca va al repositorio: está en `.gitignore`.
3. **Arrancar:**
   ```sh
   docker compose up -d --build
   docker compose ps                  # migrate debe salir con código 0; los demás en running
   curl http://127.0.0.1:8000/api/v1/health   # {"status":"ok"}
   ```
4. **HTTPS:** el servicio `caddy` del mismo `docker-compose.yml` (perfil `https`, Sprint 41) publica la API con el dominio de `RIVAL_DOMAIN` y saca y renueva solo el certificado. Usa `deploy/Caddyfile`. Arranca con `docker compose --profile https up -d --build`.
   - Caddy tiene una IP fija en la red de Docker (`172.28.0.10`), y la API solo confía en esa IP para leer la IP real de cada persona (`FORWARDED_ALLOW_IPS=172.28.0.10,127.0.0.1`). Así los límites de intentos se cuentan por persona y no por el proxy.
   - Sin el perfil (`docker compose up`, como en el CI) Caddy no se levanta.
5. **La app:** compila la app apuntando al servidor, con `EXPO_PUBLIC_API_URL=https://api.tu-dominio.com`.
6. **Datos iniciales:**
   ```sh
   docker compose run --rm api python -m app.tools.import_neighborhoods <archivo.csv>
   docker compose run --rm api python -m app.tools.grant_moderator <correo>
   ```

## Copias de seguridad

- **Diaria, desde cron:** `15 3 * * * cd /ruta/a/RIVAL/deploy && ./backup.sh >> backups/backup.log 2>&1`. Deja un archivo por día en `deploy/backups/` y borra los de más de 14 días.
- **Fuera del servidor:** copia esos archivos a otro lugar (otro disco o almacenamiento en la nube). Una copia guardada solo en el servidor se pierde con él.
- **Restaurar:** `./restore.sh backups/rival_AAAA-MM-DD_HHMM.dump`. Pide escribir RESTAURAR, detiene la API mientras tanto y reemplaza todos los datos.
- **Prueba antes del piloto:** restaura una copia en un servidor de prueba. El CI ya hace una copia y la restaura en cada cambio (trabajo «Despliegue (Docker)»).

## Actualizar a una versión nueva

```sh
cd RIVAL && git pull && cd deploy
./backup.sh                      # siempre, antes de actualizar
docker compose up -d --build     # migrate sube las migraciones nuevas antes de que arranque la API
```

## Revisar que todo esté bien

- **Salud:** `curl https://api.tu-dominio.com/api/v1/health` responde `ok` (200) o `db_unavailable` (503).
- **Registros:** `docker compose logs -f api avisos`.
- **Revisión de datos:** `docker compose run --rm api python -m app.tools.health_check` revisa la cadena de auditoría, los equipos y los contratos.
