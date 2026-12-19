#!/usr/bin/env bash
# Compila todos los servicios.
set -euo pipefail
# shellcheck source=scripts/lib/comun.sh
source "$(dirname "$0")/lib/comun.sh"

preparar_java
(cd "$raiz/back" && mvn -q package -DskipTests)
preparar_front
(cd "$raiz/front" && npm run build)
