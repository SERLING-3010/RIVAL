#!/usr/bin/env bash
# Prepara un servidor Ubuntu 24.04 recién creado para RIVAL (Sprint 41). Ver docs/despliegue.md.
# Se corre UNA vez, como root, en el servidor:   bash setup-server.sh
# Instala Docker (repositorio oficial), el cortafuegos, memoria de intercambio, actualizaciones de
# seguridad automáticas, y descarga el código en /opt/rival. No arranca nada: eso es el paso siguiente.
set -euo pipefail

REPO="https://github.com/SERLING-3010/RIVAL.git"
DIR="/opt/rival"

if [ "$(id -u)" -ne 0 ]; then
  echo "Corre este script como root (sudo bash setup-server.sh)." >&2
  exit 1
fi

echo "== Actualizaciones del sistema"
apt-get update -y
apt-get upgrade -y
apt-get install -y ca-certificates curl git ufw unattended-upgrades

echo "== Actualizaciones de seguridad automáticas"
dpkg-reconfigure -f noninteractive unattended-upgrades

echo "== Docker desde su repositorio oficial"
if ! command -v docker >/dev/null 2>&1; then
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  chmod a+r /etc/apt/keyrings/docker.asc
  . /etc/os-release
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu ${VERSION_CODENAME} stable" \
    > /etc/apt/sources.list.d/docker.list
  apt-get update -y
  apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
fi
docker --version

echo "== Cortafuegos: solo SSH, HTTP y HTTPS"
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

echo "== Memoria de intercambio de 2 GB (ayuda a construir la imagen en servidores de 1-2 GB)"
if [ ! -f /swapfile ]; then
  fallocate -l 2G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  echo "/swapfile none swap sw 0 0" >> /etc/fstab
fi

echo "== Código de RIVAL en ${DIR}"
if [ ! -d "${DIR}/.git" ]; then
  git clone "${REPO}" "${DIR}"
fi
cd "${DIR}/deploy"
if [ ! -f .env ]; then
  cp .env.example .env
  chmod 600 .env
fi

echo "== Copia de seguridad diaria a las 3:15"
mkdir -p backups
LINE="15 3 * * * cd ${DIR}/deploy && ./backup.sh >> backups/backup.log 2>&1"
( crontab -l 2>/dev/null | grep -vF "backup.sh" ; echo "${LINE}" ) | crontab -

cat <<'NEXT'

Listo. Falta:
  1. Editar /opt/rival/deploy/.env: clave de la base, RIVAL_DOMAIN, ACME_EMAIL y RIVAL_LEGAL_*.
     nano /opt/rival/deploy/.env
  2. Revisar que el dominio apunte a este servidor (registro A con la IP pública).
  3. Arrancar:
     cd /opt/rival/deploy && docker compose --profile https up -d --build
  4. Probar: curl https://TU-DOMINIO/api/v1/health
NEXT
