#!/usr/bin/env bash
# Tests del código por sí solo, rápidos. No necesita la app arrancada.
set -euo pipefail
# shellcheck source=scripts/lib/comun.sh
source "$(dirname "$0")/lib/comun.sh"

preparar_java
(cd "$raiz/back" && mvn -q test)
preparar_front
(cd "$raiz/front" && npm test)
