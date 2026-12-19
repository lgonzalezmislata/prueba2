#!/usr/bin/env bash
# Para todos los servicios.
set -euo pipefail
# shellcheck source=scripts/lib/comun.sh
source "$(dirname "$0")/lib/comun.sh"

parar_servicio back
parar_servicio front

# Los puertos tienen que quedar libres (los procesos tardan un poco en soltarlos).
fallo=0
for s in back:"$back_port" front:"$front_port"; do
    nombre=${s%%:*}
    puerto=${s#*:}
    for ((i = 0; i < 10; i++)); do
        puerto_ocupado "$puerto" || break
        sleep 1
    done
    if puerto_ocupado "$puerto"; then
        echo "ERROR: tras parar $nombre, el puerto $puerto sigue ocupado (¿lo usa otro proceso?)" >&2
        fallo=1
    fi
done
exit "$fallo"
