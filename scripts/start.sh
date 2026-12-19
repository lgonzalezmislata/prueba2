#!/usr/bin/env bash
# Arranca todos los servicios en segundo plano (logs en .run/<servicio>.log); vuelve cuando responden.
set -euo pipefail
# shellcheck source=scripts/lib/comun.sh
source "$(dirname "$0")/lib/comun.sh"

# Tiempo máximo (segundos) para que cada servicio responda.
max=180

preparar_java
preparar_front

# Si el puerto lo tiene otro proceso (no uno nuestro con su pid), no se arranca encima.
for s in back:"$back_port" front:"$front_port"; do
    nombre=${s%%:*}
    puerto=${s#*:}
    if servicio_vivo "$nombre"; then
        echo "ERROR: $nombre ya está arrancado (pid $(cat "$run_dir/$nombre.pid")); lanza antes stop" >&2
        exit 1
    fi
    if puerto_ocupado "$puerto"; then
        echo "ERROR: el puerto $puerto ($nombre) ya lo usa otro proceso" >&2
        exit 1
    fi
done

jar=$(ls "$raiz"/back/target/*.jar 2>/dev/null | grep -v '\.original$' | head -1 || true)
[ -n "$jar" ] || { echo "ERROR: no hay jar en back/target; lanza antes build" >&2; exit 1; }

arrancar_servicio back "$raiz/back" java -jar "$jar" --server.port="$back_port"
arrancar_servicio front "$raiz/front" npx ng serve --port "$front_port"

fallo=0
esperar_servicio back "$back_url" "$max" || fallo=1
esperar_servicio front "$front_url" "$max" || fallo=1
if [ "$fallo" -ne 0 ]; then
    parar_servicio back
    parar_servicio front
    exit 1
fi
echo "Arrancados: back en $back_url y front en $front_url"
